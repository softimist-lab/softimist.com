#!/usr/bin/env bash

# Tell the search engines that are not Google what this site holds.
#
# WHY THIS EXISTS
#
# Google is covered: the domain property is verified and the sitemap was
# submitted and read back as Success on 14 December 2026. Bing has the same
# sitemap. What neither covers is the NEXT change, because a sitemap is polled
# when the engine feels like it. One POST to api.indexnow.org is a push, and it
# reaches Bing, Yandex, Seznam and Naver together.
#
# WHY IT READS THE KEY OFF THE HOST INSTEAD OF HOLDING A COPY
#
# The key lives in exactly one place, `src/lib/seo/indexnow.ts`, served at
# /indexnow.txt by the route next to it. A second copy here would be a copy to
# forget the next time the key is rotated, and the failure that causes is
# silent: the engine fetches the stated location, finds a different key, and
# drops the submission.
#
# So this fetches the key from the host and submits that. `key` and
# `keyLocation` then cannot disagree, because they came from the same GET. What
# is checked instead is the SHAPE (hex, 8 to 128 characters, per the protocol),
# because that is what tells a real key apart from an HTML error page, which is
# the only way this read goes wrong.
#
# WHY IT SUBMITS THE SITEMAP RATHER THAN A HAND-WRITTEN LIST
#
# A list of URLs maintained by hand goes wrong silently the first time a route
# is added. The sitemap is already the one place that knows every public
# address, it is generated from the page registry and the content indexes, and
# it is what Google and Bing were given, so it is what to submit.
#
# WHY ONLY THE ADDRESSES THAT ARE NEW
#
# Bing's own guidance is to avoid batch mode and "prevent excessive server
# load": IndexNow is for telling an engine what has just changed, not for
# re-announcing a site it already knows. So the list that was last accepted is
# kept, and a run submits only the sitemap addresses that are not on it. A
# deploy that adds no page submits nothing.
#
# Pages that CHANGE in place are deliberately not this script's job. Announcing
# all 18 URLs on every deploy is exactly the batch behaviour Bing asks sites not
# to do, and an edited paragraph is not worth it. Use --all after a change that
# really did touch every page.
#
# The list is written only once an engine has ACCEPTED the submission, so a
# refused or unverified run is retried in full next time instead of being
# quietly forgotten. With no list yet it submits everything once.
#
# WHY A FRESH KEY "FAILING" IS NOT A FAILURE
#
# Verification is asynchronous. The first submission after a key goes live is
# answered SiteVerificationNotCompleted with HTTP 403, because the engine has
# not fetched the key file yet. That means "ask again later", not "you are
# broken", so it exits 0. Run it again a few hours on.
#
# Usage:  bash scripts/indexnow-submit.sh [--origin https://host] [--all] [--dry-run]
#         INDEXNOW_ORIGIN=https://host bash scripts/indexnow-submit.sh
#         INDEXNOW_STATE=/path/to/list bash scripts/indexnow-submit.sh
#           (default ~/.local/state/softimist-indexnow/submitted-urls.txt)

set -euo pipefail

# `sort` and `comm` must agree on the order, whatever the caller's locale.
export LC_ALL=C

ORIGIN="${INDEXNOW_ORIGIN:-https://softimist.com}"
STATE="${INDEXNOW_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/softimist-indexnow/submitted-urls.txt}"
ALL=0
DRY_RUN=0
while [ $# -gt 0 ]; do
	case "$1" in
		--origin)
			ORIGIN="${2:?indexnow: --origin needs a value}"
			shift 2
			;;
		--all)
			ALL=1
			shift
			;;
		--dry-run)
			DRY_RUN=1
			shift
			;;
		*)
			echo "indexnow: unknown argument $1" >&2
			exit 1
			;;
	esac
done
ORIGIN="${ORIGIN%/}"

# Must match INDEXNOW_KEY_PATH and INDEXNOW_ENDPOINT in src/lib/seo/indexnow.ts.
KEY_LOCATION="${ORIGIN}/indexnow.txt"
ENDPOINT="https://api.indexnow.org/indexnow"
MAX_URLS=10000

need() {
	command -v "$1" >/dev/null || {
		echo "indexnow: $1 is required but not installed" >&2
		exit 1
	}
}
need curl
need jq

response="$(mktemp)"

# The key as the host serves it, which is the only copy there is.
#
# Deliberately NOT `curl -L`. The protocol has the engine fetch keyLocation
# itself, and an engine that lands on a redirect is entitled to give up. If
# this followed the redirect it would report a healthy key for a host where
# every real submission would then be refused, which is the failure this read
# exists to catch. So a redirect is an error here, and it is named as one.
body="$(mktemp)"
trap 'rm -f "$response" "$body"' EXIT
probe="$(curl -sS --max-time 20 -o "$body" -w '%{http_code} %{redirect_url}' "$KEY_LOCATION" || echo "000 ")"
status="${probe%% *}"
redirect="${probe#* }"
key="$(tr -d '[:space:]' <"$body")"

case "$status" in
	3??)
		echo "indexnow: $KEY_LOCATION redirects, so the key is not served where the submission says it is" >&2
		echo "  HTTP $status -> ${redirect:-unknown}" >&2
		echo "  point INDEXNOW_ORIGIN at the host that answers 200, or stop the redirect" >&2
		exit 1
		;;
	200) ;;
	000)
		echo "indexnow: $KEY_LOCATION could not be reached, not submitting" >&2
		exit 1
		;;
	*)
		echo "indexnow: $KEY_LOCATION answered HTTP $status, not submitting" >&2
		exit 1
		;;
esac

if ! printf '%s' "$key" | grep -qiE '^[a-f0-9]{8,128}$'; then
	echo "indexnow: $KEY_LOCATION served something that is not a key, not submitting" >&2
	echo "  the protocol wants 8 to 128 hexadecimal characters" >&2
	echo "  if the site is up, the route is probably not deployed yet" >&2
	exit 1
fi

sitemap="$(curl -fsS --max-time 60 "${ORIGIN}/sitemap.xml" \
	| grep -oE '<loc>[^<]+</loc>' \
	| sed -e 's|<loc>||' -e 's|</loc>||' \
	| sort -u)"

if [ -z "$sitemap" ]; then
	echo "indexnow: the sitemap yielded no URLs, not submitting" >&2
	exit 1
fi

# Checked BEFORE anything is sent: a list that cannot be written would make
# every later deploy a whole-sitemap batch again, which is what this avoids.
if [ "$DRY_RUN" -eq 0 ]; then
	state_dir="$(dirname "$STATE")"
	if ! mkdir -p "$state_dir" 2>/dev/null || [ ! -w "$state_dir" ]; then
		echo "indexnow: cannot write $STATE, not submitting" >&2
		echo "  set INDEXNOW_STATE to a writable path" >&2
		exit 1
	fi
fi

if [ "$ALL" -eq 0 ] && [ -s "$STATE" ]; then
	urls="$(comm -13 <(sort -u "$STATE") <(printf '%s\n' "$sitemap"))"
	scope="new since the last accepted submission"
else
	urls="$sitemap"
	if [ "$ALL" -eq 1 ]; then
		scope="the whole sitemap (--all)"
	else
		scope="the whole sitemap (no earlier submission recorded in $STATE)"
	fi
fi

# Remembered only once an engine has accepted it. See the header.
remember() {
	printf '%s\n' "$sitemap" >"$STATE.tmp"
	mv "$STATE.tmp" "$STATE"
}

count="$(printf '%s\n' "$urls" | grep -c . || true)"
if [ "$count" -eq 0 ]; then
	echo "indexnow: no new URLs in the sitemap since the last submission, nothing to send"
	# Still re-recorded, so a page taken down and later restored is announced
	# again as new.
	if [ "$DRY_RUN" -eq 0 ]; then
		remember
	fi
	exit 0
fi
if [ "$DRY_RUN" -eq 1 ]; then
	echo "indexnow: DRY RUN, would submit $count URLs: $scope"
	printf '%s\n' "$urls" | head -20 | sed 's/^/  /'
	if [ "$count" -gt 20 ]; then
		echo "  and $((count - 20)) more"
	fi
	exit 0
fi
if [ "$count" -gt "$MAX_URLS" ]; then
	echo "indexnow: $count URLs exceeds the $MAX_URLS cap, split the submission" >&2
	exit 1
fi

# Built with jq so a quote or an ampersand in a URL cannot break the JSON.
# Hand-rolled string concatenation is how these scripts usually fail.
payload="$(printf '%s\n' "$urls" | jq -R . | jq -s \
	--arg host "${ORIGIN#*://}" \
	--arg key "$key" \
	--arg loc "$KEY_LOCATION" \
	'{host: $host, key: $key, keyLocation: $loc, urlList: .}')"

code="$(curl -sS -o "$response" -w '%{http_code}' \
	--max-time 60 -X POST "$ENDPOINT" \
	-H 'Content-Type: application/json; charset=utf-8' \
	--data "$payload")"

# The STATUS is what is tested, not the body: 403 and 422 arrive with a
# perfectly ordinary-looking JSON body and mean the submission was dropped.
case "$code" in
	200 | 202)
		remember
		echo "indexnow: submitted $count URLs for ${ORIGIN#*://}: $scope (HTTP $code)"
		;;
	403)
		if grep -q 'SiteVerificationNotCompleted' "$response"; then
			echo "indexnow: key not verified yet, $count URLs not submitted (HTTP 403)"
			echo "  this is normal for a newly deployed key; run again in a few hours"
			exit 0
		fi
		echo "indexnow: refused, the key file could not be read (HTTP 403)" >&2
		head -c 400 "$response" >&2
		echo >&2
		exit 1
		;;
	422)
		echo "indexnow: refused, key or URLs do not belong to this host (HTTP 422)" >&2
		head -c 400 "$response" >&2
		echo >&2
		exit 1
		;;
	*)
		echo "indexnow: submission REFUSED (HTTP $code)" >&2
		head -c 400 "$response" >&2
		echo >&2
		exit 1
		;;
esac
