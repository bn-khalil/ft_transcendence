#!/bin/bash
set -euo pipefail

FEED="http://localhost:3000"
USER1="a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"
USER2="b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e"
PASS=0; FAIL=0; TOTAL=0

check() {
  TOTAL=$((TOTAL+1))
  local desc="$1" expected="$2" actual="$3"
  if [ "$actual" = "$expected" ]; then
    PASS=$((PASS+1)); echo "  PASS [$TOTAL] $desc"
  else
    FAIL=$((FAIL+1)); echo "  FAIL [$TOTAL] $desc (expected=$expected actual=$actual)"
  fi
}

echo "=== Creating a test post ==="
POST_RES=$(docker exec feed-posts-service curl -s -X POST "$FEED/posts" \
  -H "Content-Type: application/json" \
  -H "X-User-Id: $USER1" -H "X-User-Role: USER" \
  -d '{"title":"Comment Test Post","content":"Testing comments"}')
POST_ID=$(echo "$POST_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "Post ID: $POST_ID"

echo ""
echo "=== 1. Create a comment ==="
C1_RES=$(docker exec feed-posts-service curl -s -X POST "$FEED/posts/$POST_ID/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":"First comment"}')
C1_ID=$(echo "$C1_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
C1_CONTENT=$(echo "$C1_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['content'])")
C1_ACCOUNT=$(echo "$C1_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['accountId'])")
check "comment created with correct content" "First comment" "$C1_CONTENT"
check "comment has correct accountId" "$USER1" "$C1_ACCOUNT"

echo ""
echo "=== 2. Create comment on non-existent post ==="
HTTP_404=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$FEED/posts/00000000-0000-0000-0000-000000000000/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":"Should fail"}')
check "comment on missing post returns 404" "404" "$HTTP_404"

echo ""
echo "=== 3. Create comment without auth ==="
HTTP_401=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$FEED/posts/$POST_ID/comments" \
  -H "Content-Type: application/json" \
  -d '{"content":"No auth"}')
check "no auth returns 401" "401" "$HTTP_401"

echo ""
echo "=== 4. Create comment with empty content ==="
HTTP_400=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$FEED/posts/$POST_ID/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":""}')
check "empty content returns 400" "400" "$HTTP_400"

echo ""
echo "=== 5. Create comment with whitespace-only content ==="
HTTP_400_WS=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$FEED/posts/$POST_ID/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":"   "}')
check "whitespace-only content returns 400" "400" "$HTTP_400_WS"

echo ""
echo "=== 6. List comments (paginated) ==="
# Create more comments
for i in 2 3 4 5; do
  docker exec feed-posts-service curl -s -X POST "$FEED/posts/$POST_ID/comments" \
    -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
    -d "{\"content\":\"Comment number $i\"}" > /dev/null
done

LIST_RES=$(docker exec feed-posts-service curl -s "$FEED/posts/$POST_ID/comments?limit=2")
LIST_COUNT=$(echo "$LIST_RES" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['items']))")
HAS_MORE=$(echo "$LIST_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['hasMore'])")
NEXT_CURSOR=$(echo "$LIST_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['nextCursor'])")
check "list returns 2 items with limit=2" "2" "$LIST_COUNT"
check "hasMore is True" "True" "$HAS_MORE"

echo ""
echo "=== 7. Paginate with cursor ==="
PAGE2_RES=$(docker exec feed-posts-service curl -s "$FEED/posts/$POST_ID/comments?limit=2&cursor=$NEXT_CURSOR")
PAGE2_COUNT=$(echo "$PAGE2_RES" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['items']))")
check "page 2 returns 2 items" "2" "$PAGE2_COUNT"

echo ""
echo "=== 8. Last page ==="
CURSOR2=$(echo "$PAGE2_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['nextCursor'])")
PAGE3_RES=$(docker exec feed-posts-service curl -s "$FEED/posts/$POST_ID/comments?limit=2&cursor=$CURSOR2")
PAGE3_COUNT=$(echo "$PAGE3_RES" | python3 -c "import sys,json; print(len(json.load(sys.stdin)['items']))")
PAGE3_HAS_MORE=$(echo "$PAGE3_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['hasMore'])")
check "last page returns 1 item" "1" "$PAGE3_COUNT"
check "last page hasMore is False" "False" "$PAGE3_HAS_MORE"

echo ""
echo "=== 9. Invalid limit ==="
HTTP_LIM=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  "$FEED/posts/$POST_ID/comments?limit=0")
check "limit=0 returns 400" "400" "$HTTP_LIM"

echo ""
echo "=== 10. Update comment (owner) ==="
UPD_RES=$(docker exec feed-posts-service curl -s -X PATCH "$FEED/posts/$POST_ID/comments/$C1_ID" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":"Updated first comment"}')
UPD_CONTENT=$(echo "$UPD_RES" | python3 -c "import sys,json; print(json.load(sys.stdin)['content'])")
check "comment updated successfully" "Updated first comment" "$UPD_CONTENT"

echo ""
echo "=== 11. Update comment (non-owner) ==="
HTTP_403=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X PATCH "$FEED/posts/$POST_ID/comments/$C1_ID" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER2" \
  -d '{"content":"Hacked"}')
check "non-owner update returns 403" "403" "$HTTP_403"

echo ""
echo "=== 12. Delete comment (non-owner) ==="
HTTP_403D=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X DELETE "$FEED/posts/$POST_ID/comments/$C1_ID" \
  -H "X-User-Id: $USER2")
check "non-owner delete returns 403" "403" "$HTTP_403D"

echo ""
echo "=== 13. Delete comment (owner) ==="
HTTP_DEL=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X DELETE "$FEED/posts/$POST_ID/comments/$C1_ID" \
  -H "X-User-Id: $USER1")
check "owner delete succeeds (200)" "200" "$HTTP_DEL"

echo ""
echo "=== 14. Delete non-existent comment ==="
HTTP_404D=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  -X DELETE "$FEED/posts/$POST_ID/comments/$C1_ID" \
  -H "X-User-Id: $USER1")
check "delete already-deleted comment returns 404" "404" "$HTTP_404D"

echo ""
echo "=== 15. Feed includes commentCount and recentComments ==="
FEED_RES=$(docker exec feed-posts-service curl -s "$FEED/posts" -H "X-User-Id: $USER1")
COMMENT_COUNT=$(echo "$FEED_RES" | python3 -c "
import sys,json
data = json.load(sys.stdin)
for p in data['items']:
    if p['id'] == '$POST_ID':
        print(p['commentCount']); break
")
RECENT_LEN=$(echo "$FEED_RES" | python3 -c "
import sys,json
data = json.load(sys.stdin)
for p in data['items']:
    if p['id'] == '$POST_ID':
        print(len(p['recentComments'])); break
")
check "feed shows commentCount = 4 (5 created - 1 deleted)" "4" "$COMMENT_COUNT"
check "feed shows 3 recentComments (max 3)" "3" "$RECENT_LEN"

echo ""
echo "=== 16. Recent comments are newest first ==="
RECENT_ORDER=$(echo "$FEED_RES" | python3 -c "
import sys,json
data = json.load(sys.stdin)
for p in data['items']:
    if p['id'] == '$POST_ID':
        dates = [c['createdAt'] for c in p['recentComments']]
        print('DESC' if dates == sorted(dates, reverse=True) else 'WRONG')
        break
")
check "recentComments are newest first" "DESC" "$RECENT_ORDER"

echo ""
echo "=== 17. Cascade delete — post deletion removes comments ==="
# Create a temp post with a comment
TEMP_POST=$(docker exec feed-posts-service curl -s -X POST "$FEED/posts" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" -H "X-User-Role: USER" \
  -d '{"title":"Temp","content":"Will be deleted"}')
TEMP_ID=$(echo "$TEMP_POST" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
docker exec feed-posts-service curl -s -X POST "$FEED/posts/$TEMP_ID/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER1" \
  -d '{"content":"Doomed comment"}' > /dev/null
docker exec feed-posts-service curl -s -X DELETE "$FEED/posts/$TEMP_ID" -H "X-User-Id: $USER1" > /dev/null
HTTP_LIST_GONE=$(docker exec feed-posts-service curl -s -o /dev/null -w "%{http_code}" \
  "$FEED/posts/$TEMP_ID/comments")
check "listing comments of deleted post returns 404" "404" "$HTTP_LIST_GONE"

echo ""
echo "=== 18. Multi-user comments ==="
C_U2=$(docker exec feed-posts-service curl -s -X POST "$FEED/posts/$POST_ID/comments" \
  -H "Content-Type: application/json" -H "X-User-Id: $USER2" \
  -d '{"content":"Comment from user 2"}')
C_U2_ACCOUNT=$(echo "$C_U2" | python3 -c "import sys,json; print(json.load(sys.stdin)['accountId'])")
check "user2 comment has correct accountId" "$USER2" "$C_U2_ACCOUNT"

echo ""
echo "=== Cleanup: delete test post ==="
docker exec feed-posts-service curl -s -X DELETE "$FEED/posts/$POST_ID" -H "X-User-Id: $USER1" > /dev/null

echo ""
echo "==============================="
echo "Results: $PASS passed, $FAIL failed, $TOTAL total"
echo "==============================="
