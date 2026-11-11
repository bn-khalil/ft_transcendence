#!/usr/bin/env bash
# Feed service integration tests — runs against the live container.
# Usage: bash test/feed-integration.sh
# Requires: feed-posts-service container running and healthy, jq installed.
set -euo pipefail

BASE="http://127.0.0.1:3000/posts"
USER_A="a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"
USER_B="b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e"
PASS=0
FAIL=0

run() {
  local name="$1"; shift
  if "$@"; then
    PASS=$((PASS+1))
    echo "  PASS  $name"
  else
    FAIL=$((FAIL+1))
    echo "  FAIL  $name"
  fi
}

req() {
  docker exec feed-posts-service sh -c "curl -s -w '\n%{http_code}' $*"
}

# ── Cleanup: delete all posts by USER_A and USER_B from prior runs ──
cleanup_ids=$(docker exec feed-posts-service sh -c \
  "curl -s '$BASE?limit=50'" | jq -r ".items[] | select(.authorId==\"$USER_A\" or .authorId==\"$USER_B\") | .id")
for cid in $cleanup_ids; do
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X DELETE '$BASE/$cid' -H 'x-user-id: $USER_A'" 2>/dev/null || true
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X DELETE '$BASE/$cid' -H 'x-user-id: $USER_B'" 2>/dev/null || true
done

echo ""
echo "═══════════════════════════════════════════"
echo "  Feed Service Integration Tests (M8)"
echo "═══════════════════════════════════════════"
echo ""

# ────────────────────────────────────────────
echo "── 1. Post creation & validation ──"
# ────────────────────────────────────────────

# Valid post by USER
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Test post\",\"content\":\"Hello world\"}'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
POST_A_ID=$(echo "$body" | jq -r '.id')
run "Create post (USER) returns 201" [ "$code" = "201" ]
run "Created post has correct title" [ "$(echo "$body" | jq -r '.title')" = "Test post" ]
run "Created post has correct authorId" [ "$(echo "$body" | jq -r '.authorId')" = "$USER_A" ]
run "Created post has authorRole USER" [ "$(echo "$body" | jq -r '.authorRole')" = "USER" ]

# Valid post by COMPANY
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_B' -H 'x-user-role: COMPANY' -d '{\"title\":\"Company post\",\"content\":\"We are hiring\"}'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
POST_B_ID=$(echo "$body" | jq -r '.id')
run "Create post (COMPANY) returns 201" [ "$code" = "201" ]
run "Company post has authorRole COMPANY" [ "$(echo "$body" | jq -r '.authorRole')" = "COMPANY" ]

# Empty title
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"\",\"content\":\"text\"}'")
code=$(echo "$resp" | tail -1)
run "Empty title rejected with 400" [ "$code" = "400" ]

# Whitespace-only title
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"   \",\"content\":\"text\"}'")
code=$(echo "$resp" | tail -1)
run "Whitespace-only title rejected with 400" [ "$code" = "400" ]

# Missing content
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Ok\"}'")
code=$(echo "$resp" | tail -1)
run "Missing content rejected with 400" [ "$code" = "400" ]

# Title too long (101 chars)
LONG_TITLE=$(printf 'A%.0s' {1..101})
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"$LONG_TITLE\",\"content\":\"text\"}'")
code=$(echo "$resp" | tail -1)
run "Title >100 chars rejected with 400" [ "$code" = "400" ]

# Unknown property rejected
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Ok\",\"content\":\"text\",\"authorId\":\"fake\"}'")
code=$(echo "$resp" | tail -1)
run "Unknown property rejected with 400" [ "$code" = "400" ]

echo ""
echo "── 2. Auth / identity ──"

# No x-user-id header → 401
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -d '{\"title\":\"No auth\",\"content\":\"text\"}'")
code=$(echo "$resp" | tail -1)
run "Missing x-user-id on POST → 401" [ "$code" = "401" ]

# Invalid x-user-id → 401
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: not-a-uuid' -H 'x-user-role: USER' -d '{\"title\":\"Bad id\",\"content\":\"text\"}'")
code=$(echo "$resp" | tail -1)
run "Invalid x-user-id on POST → 401" [ "$code" = "401" ]

# No x-user-id on DELETE → 401
resp=$(req "-X DELETE '$BASE/$POST_A_ID'")
code=$(echo "$resp" | tail -1)
run "Missing x-user-id on DELETE → 401" [ "$code" = "401" ]

echo ""
echo "── 3. Ownership ──"

# User B cannot update User A's post
resp=$(req "-X PATCH '$BASE/$POST_A_ID' -H 'Content-Type: application/json' -H 'x-user-id: $USER_B' -d '{\"title\":\"Hijack\"}'")
code=$(echo "$resp" | tail -1)
run "Non-owner PATCH → 403" [ "$code" = "403" ]

# User B cannot delete User A's post
resp=$(req "-X DELETE '$BASE/$POST_A_ID' -H 'x-user-id: $USER_B'")
code=$(echo "$resp" | tail -1)
run "Non-owner DELETE → 403" [ "$code" = "403" ]

# Owner can update
resp=$(req "-X PATCH '$BASE/$POST_A_ID' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -d '{\"content\":\"Updated content\"}'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
run "Owner PATCH → 200" [ "$code" = "200" ]
run "Content updated correctly" [ "$(echo "$body" | jq -r '.content')" = "Updated content" ]
run "Title preserved on partial update" [ "$(echo "$body" | jq -r '.title')" = "Test post" ]

echo ""
echo "── 4. Read single post / missing / bad UUID ──"

# Get by ID
resp=$(req "'$BASE/$POST_A_ID'")
code=$(echo "$resp" | tail -1)
run "GET existing post → 200" [ "$code" = "200" ]

# Bad UUID format
resp=$(req "'$BASE/not-a-uuid'")
code=$(echo "$resp" | tail -1)
run "GET bad UUID → 400" [ "$code" = "400" ]

# Valid UUID, not found
resp=$(req "'$BASE/00000000-0000-4000-a000-000000000000'")
code=$(echo "$resp" | tail -1)
run "GET missing post → 404" [ "$code" = "404" ]

echo ""
echo "── 5. Pagination basics ──"

# Seed more posts for pagination testing
for i in $(seq 1 8); do
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Page post $i\",\"content\":\"Content $i\"}'"
done

# Now we have 10 posts (2 original + 8 new). Page through with limit=3.
page1=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=3'")
p1_count=$(echo "$page1" | jq '.items | length')
p1_hasMore=$(echo "$page1" | jq '.hasMore')
p1_cursor=$(echo "$page1" | jq -r '.nextCursor')
run "Page 1: 3 items" [ "$p1_count" = "3" ]
run "Page 1: hasMore=true" [ "$p1_hasMore" = "true" ]
run "Page 1: nextCursor present" [ "$p1_cursor" != "null" ]

page2=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=3&cursor=$p1_cursor'")
p2_count=$(echo "$page2" | jq '.items | length')
p2_cursor=$(echo "$page2" | jq -r '.nextCursor')

# Collect IDs and check no overlap
p1_ids=$(echo "$page1" | jq -r '.items[].id' | sort)
p2_ids=$(echo "$page2" | jq -r '.items[].id' | sort)
overlap=$(comm -12 <(echo "$p1_ids") <(echo "$p2_ids") | wc -l)
run "Page 2: 3 items" [ "$p2_count" = "3" ]
run "No overlap between page 1 and 2" [ "$overlap" -eq 0 ]

# Page to the end
all_ids=""
cursor=""
pages=0
while true; do
  pages=$((pages+1))
  if [ -z "$cursor" ]; then
    resp_page=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=4&authorId=$USER_A'")
  else
    resp_page=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=4&authorId=$USER_A&cursor=$cursor'")
  fi
  ids=$(echo "$resp_page" | jq -r '.items[].id')
  all_ids="$all_ids $ids"
  has_more=$(echo "$resp_page" | jq '.hasMore')
  cursor=$(echo "$resp_page" | jq -r '.nextCursor')
  if [ "$has_more" = "false" ]; then break; fi
  if [ $pages -ge 20 ]; then break; fi
done
total=$(echo $all_ids | tr ' ' '\n' | grep -c .)
unique=$(echo $all_ids | tr ' ' '\n' | sort -u | grep -c .)
run "Full pagination: no duplicates ($total total, $unique unique)" [ "$total" -eq "$unique" ]
run "Full pagination: got all USER_A posts (expected 9)" [ "$total" -eq 9 ]

echo ""
echo "── 6. Pagination edge cases ──"

# Bad limit values
resp=$(req "'$BASE?limit=0'")
code=$(echo "$resp" | tail -1)
run "limit=0 → 400" [ "$code" = "400" ]

resp=$(req "'$BASE?limit=51'")
code=$(echo "$resp" | tail -1)
run "limit=51 → 400" [ "$code" = "400" ]

resp=$(req "'$BASE?limit=-1'")
code=$(echo "$resp" | tail -1)
run "limit=-1 → 400" [ "$code" = "400" ]

resp=$(req "'$BASE?limit=abc'")
code=$(echo "$resp" | tail -1)
run "limit=abc → 400" [ "$code" = "400" ]

# Bad cursor
resp=$(req "'$BASE?cursor=not-valid-base64'")
code=$(echo "$resp" | tail -1)
run "Invalid cursor → 400" [ "$code" = "400" ]

# Bad authorId
resp=$(req "'$BASE?authorId=not-a-uuid'")
code=$(echo "$resp" | tail -1)
run "Invalid authorId → 400" [ "$code" = "400" ]

# Unknown query param
resp=$(req "'$BASE?foo=bar'")
code=$(echo "$resp" | tail -1)
run "Unknown query param → 400" [ "$code" = "400" ]

# authorId filter
filtered=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=50&authorId=$USER_B'")
f_count=$(echo "$filtered" | jq '.items | length')
run "authorId filter: only USER_B posts (expected 1)" [ "$f_count" = "1" ]

echo ""
echo "── 7. Equal-timestamp stress test ──"

# Burst-insert 5 posts concurrently
for i in $(seq 1 5); do
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Burst $i\",\"content\":\"Timestamp stress\"}'" &
done
wait
sleep 1

# Page through the burst posts one at a time
burst_ids=""
cursor=""
steps=0
while true; do
  steps=$((steps+1))
  if [ -z "$cursor" ]; then
    resp_page=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1'")
  else
    resp_page=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1&cursor=$cursor'")
  fi
  id=$(echo "$resp_page" | jq -r '.items[0].id // empty')
  if [ -z "$id" ]; then break; fi
  burst_ids="$burst_ids $id"
  has_more=$(echo "$resp_page" | jq '.hasMore')
  cursor=$(echo "$resp_page" | jq -r '.nextCursor')
  if [ "$has_more" = "false" ]; then break; fi
  if [ $steps -ge 30 ]; then break; fi
done
burst_total=$(echo $burst_ids | tr ' ' '\n' | grep -c .)
burst_unique=$(echo $burst_ids | tr ' ' '\n' | sort -u | grep -c .)
run "Equal-timestamp: no dups, no skips ($burst_total total, $burst_unique unique)" [ "$burst_total" -eq "$burst_unique" ]

echo ""
echo "── 8. Delete & cascade ──"

# Owner can delete
resp=$(req "-X DELETE '$BASE/$POST_A_ID' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Owner DELETE → 204" [ "$code" = "204" ]

# Deleted post returns 404
resp=$(req "'$BASE/$POST_A_ID'")
code=$(echo "$resp" | tail -1)
run "Deleted post → 404" [ "$code" = "404" ]

# Delete non-existent post
resp=$(req "-X DELETE '$BASE/00000000-0000-4000-a000-000000000000' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Delete missing post → 404" [ "$code" = "404" ]

echo ""
echo "── 9. Empty feed ──"

# Use a UUID that has no posts
empty=$(docker exec feed-posts-service sh -c "curl -s '$BASE?authorId=00000000-0000-4000-a000-000000000099&limit=10'")
e_count=$(echo "$empty" | jq '.items | length')
e_hasMore=$(echo "$empty" | jq '.hasMore')
e_cursor=$(echo "$empty" | jq -r '.nextCursor')
run "Empty feed: 0 items" [ "$e_count" = "0" ]
run "Empty feed: hasMore=false" [ "$e_hasMore" = "false" ]
run "Empty feed: nextCursor=null" [ "$e_cursor" = "null" ]

# ── Cleanup test posts ──
cleanup_ids=$(docker exec feed-posts-service sh -c \
  "curl -s '$BASE?limit=50'" | jq -r ".items[] | select(.authorId==\"$USER_A\" or .authorId==\"$USER_B\") | .id")
for cid in $cleanup_ids; do
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X DELETE '$BASE/$cid' -H 'x-user-id: $USER_A'" 2>/dev/null || true
  docker exec feed-posts-service sh -c \
    "curl -s -o /dev/null -X DELETE '$BASE/$cid' -H 'x-user-id: $USER_B'" 2>/dev/null || true
done

echo ""
echo "═══════════════════════════════════════════"
echo "  Results: $PASS passed, $FAIL failed"
echo "═══════════════════════════════════════════"
echo ""

[ "$FAIL" -eq 0 ] || exit 1
