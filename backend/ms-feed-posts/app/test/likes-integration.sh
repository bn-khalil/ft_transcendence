#!/usr/bin/env bash
# Likes integration tests — runs against the live container.
# Usage: bash test/likes-integration.sh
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
echo "  Likes Integration Tests (M9)"
echo "═══════════════════════════════════════════"
echo ""

# Create a test post
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Like test post\",\"content\":\"Testing likes feature\"}'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
POST_ID=$(echo "$body" | jq -r '.id')
run "Setup: create test post → 201" [ "$code" = "201" ]

# ────────────────────────────────────────────
echo ""
echo "── 1. Toggle like ON ──"
# ────────────────────────────────────────────

resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
run "Like toggle ON → 201" [ "$code" = "201" ]
run "Response shows liked=true" [ "$(echo "$body" | jq -r '.liked')" = "true" ]

# ────────────────────────────────────────────
echo ""
echo "── 2. Feed shows like count and likedByMe ──"
# ────────────────────────────────────────────

feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_A'")
feed_post=$(echo "$feed" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likeCount=1 after one like" [ "$(echo "$feed_post" | jq '.likeCount')" = "1" ]
run "Feed: likedByMe=true for liker" [ "$(echo "$feed_post" | jq '.likedByMe')" = "true" ]

# Different user sees likedByMe=false
feed_other=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_B'")
feed_post_other=$(echo "$feed_other" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likedByMe=false for non-liker" [ "$(echo "$feed_post_other" | jq '.likedByMe')" = "false" ]
run "Feed: likeCount=1 visible to non-liker" [ "$(echo "$feed_post_other" | jq '.likeCount')" = "1" ]

# ────────────────────────────────────────────
echo ""
echo "── 3. Idempotent like (double like) ──"
# ────────────────────────────────────────────

# Like again — should toggle OFF, not error
resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
run "Double like toggles OFF → 201" [ "$code" = "201" ]
run "Response shows liked=false" [ "$(echo "$body" | jq -r '.liked')" = "false" ]

feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_A'")
feed_post=$(echo "$feed" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likeCount=0 after unlike" [ "$(echo "$feed_post" | jq '.likeCount')" = "0" ]
run "Feed: likedByMe=false after unlike" [ "$(echo "$feed_post" | jq '.likedByMe')" = "false" ]

# ────────────────────────────────────────────
echo ""
echo "── 4. Unlike when not liked (idempotent) ──"
# ────────────────────────────────────────────

# Post is already unliked, toggling should like it (not error)
resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
run "Toggle from unliked → liked, returns 201" [ "$code" = "201" ]
run "Response shows liked=true" [ "$(echo "$body" | jq -r '.liked')" = "true" ]

# ────────────────────────────────────────────
echo ""
echo "── 5. Multiple users liking same post ──"
# ────────────────────────────────────────────

# USER_B also likes the post
resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: $USER_B'")
code=$(echo "$resp" | tail -1)
body=$(echo "$resp" | sed '$d')
run "User B likes same post → 201" [ "$code" = "201" ]
run "User B response liked=true" [ "$(echo "$body" | jq -r '.liked')" = "true" ]

feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_A'")
feed_post=$(echo "$feed" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likeCount=2 with two likers" [ "$(echo "$feed_post" | jq '.likeCount')" = "2" ]
run "Feed: likedByMe=true for User A" [ "$(echo "$feed_post" | jq '.likedByMe')" = "true" ]

feed_b=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_B'")
feed_post_b=$(echo "$feed_b" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likedByMe=true for User B" [ "$(echo "$feed_post_b" | jq '.likedByMe')" = "true" ]

# User A unlikes, count drops to 1
resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: $USER_A'")
feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=1' -H 'x-user-id: $USER_A'")
feed_post=$(echo "$feed" | jq ".items[] | select(.id==\"$POST_ID\")")
run "Feed: likeCount=1 after User A unlikes" [ "$(echo "$feed_post" | jq '.likeCount')" = "1" ]
run "Feed: likedByMe=false for User A after unlike" [ "$(echo "$feed_post" | jq '.likedByMe')" = "false" ]

# ────────────────────────────────────────────
echo ""
echo "── 6. Auth required for like ──"
# ────────────────────────────────────────────

# No x-user-id header
resp=$(req "-X POST '$BASE/$POST_ID/like'")
code=$(echo "$resp" | tail -1)
run "Like without x-user-id → 401" [ "$code" = "401" ]

# Invalid x-user-id
resp=$(req "-X POST '$BASE/$POST_ID/like' -H 'x-user-id: not-a-uuid'")
code=$(echo "$resp" | tail -1)
run "Like with invalid x-user-id → 401" [ "$code" = "401" ]

# ────────────────────────────────────────────
echo ""
echo "── 7. Like missing post ──"
# ────────────────────────────────────────────

resp=$(req "-X POST '$BASE/00000000-0000-4000-a000-000000000000/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Like non-existent post → 404" [ "$code" = "404" ]

# Bad UUID
resp=$(req "-X POST '$BASE/not-a-uuid/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Like bad UUID → 400" [ "$code" = "400" ]

# ────────────────────────────────────────────
echo ""
echo "── 8. Cascade delete: post deletion removes likes ──"
# ────────────────────────────────────────────

# Create a fresh post, like it with both users
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Cascade test\",\"content\":\"Will be deleted\"}'")
CASCADE_POST_ID=$(echo "$resp" | sed '$d' | jq -r '.id')

docker exec feed-posts-service sh -c "curl -s -o /dev/null -X POST '$BASE/$CASCADE_POST_ID/like' -H 'x-user-id: $USER_A'"
docker exec feed-posts-service sh -c "curl -s -o /dev/null -X POST '$BASE/$CASCADE_POST_ID/like' -H 'x-user-id: $USER_B'"

# Verify likes exist
feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=10' -H 'x-user-id: $USER_A'")
cascade_post=$(echo "$feed" | jq ".items[] | select(.id==\"$CASCADE_POST_ID\")")
run "Cascade setup: post has 2 likes" [ "$(echo "$cascade_post" | jq '.likeCount')" = "2" ]

# Delete the post
resp=$(req "-X DELETE '$BASE/$CASCADE_POST_ID' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Delete post with likes → 204" [ "$code" = "204" ]

# Verify post is gone
resp=$(req "'$BASE/$CASCADE_POST_ID'")
code=$(echo "$resp" | tail -1)
run "Deleted post → 404" [ "$code" = "404" ]

# Try to like the deleted post — should 404
resp=$(req "-X POST '$BASE/$CASCADE_POST_ID/like' -H 'x-user-id: $USER_A'")
code=$(echo "$resp" | tail -1)
run "Like deleted post → 404" [ "$code" = "404" ]

# ────────────────────────────────────────────
echo ""
echo "── 9. Rapid toggle stress test ──"
# ────────────────────────────────────────────

# Create a post and toggle like 10 times rapidly
resp=$(req "-X POST '$BASE' -H 'Content-Type: application/json' -H 'x-user-id: $USER_A' -H 'x-user-role: USER' -d '{\"title\":\"Rapid toggle\",\"content\":\"Stress test\"}'")
STRESS_POST_ID=$(echo "$resp" | sed '$d' | jq -r '.id')

last_liked=""
for i in $(seq 1 10); do
  resp=$(req "-X POST '$BASE/$STRESS_POST_ID/like' -H 'x-user-id: $USER_A'")
  last_liked=$(echo "$resp" | sed '$d' | jq -r '.liked')
done

# After 10 toggles (even number), should be unliked
run "Rapid toggle: 10 toggles ends with liked=false" [ "$last_liked" = "false" ]

feed=$(docker exec feed-posts-service sh -c "curl -s '$BASE?limit=10' -H 'x-user-id: $USER_A'")
stress_post=$(echo "$feed" | jq ".items[] | select(.id==\"$STRESS_POST_ID\")")
run "Rapid toggle: likeCount=0 after even toggles" [ "$(echo "$stress_post" | jq '.likeCount')" = "0" ]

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
