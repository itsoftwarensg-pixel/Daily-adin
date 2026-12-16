#!/usr/bin/env bash
# Exercise the release transition only. No server, filesystem links or PM2 needed.
set -euo pipefail
cd "$(dirname "$0")/.."
bash -n deploy.sh

if [[ $# == 0 ]]; then
  for scenario in success reload start health stale save rollback-failure; do
    status=0
    output="$(bash "$0" "$scenario" 2>&1)" || status=$?
    echo "$scenario ($status): $output"
    [[ "$output" == *"switch /new"* ]]
    if [[ "$scenario" == success ]]; then
      [[ "$status" == 0 && "$output" != *"switch /old"* ]]
    else
      [[ "$status" != 0 && "$output" == *"switch /old"* ]]
      if [[ "$scenario" == rollback-failure ]]; then
        [[ "$output" == *"CRITICAL"* ]]
      else
        [[ "$output" == *"Previous release verified."* ]]
      fi
    fi
  done
  exit 0
fi

scenario=$1
APP_ROOT=/mock CURRENT_LINK=/mock/current APP_NAME=daily-adin PORT=3000
PREVIOUS_TARGET=/old NEW_RELEASE=/new RELEASE_ID=test CHECK=mock
current=/old
ln() { pending_target=$2; }
mv() { current=$pending_target; echo "switch $current"; }
sleep() { :; }
readlink() {
  if [[ $2 == /proc/* && $current == /new && $scenario == stale ]]; then
    echo /old
  else
    echo "$current"
  fi
}
node() { [[ $current == /old || $scenario != health ]]; }
pm2() {
  case "$1" in
    pid) echo 123 ;;
    describe) [[ $scenario != start ]] ;;
    reload|start|save)
      [[ $scenario != rollback-failure && ( $current == /old || $scenario != "$1" ) ]] ;;
    *) return 1 ;;
  esac
}

source <(sed -n '/^switch_release() {/,/^trap - EXIT INT TERM HUP/p' deploy.sh)
