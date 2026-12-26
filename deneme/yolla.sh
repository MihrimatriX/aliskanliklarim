#!/bin/bash
# yolla.sh <klasör> <dal>: sonucu bu deponun ayrı bir dalına koyar
cd $1 && rm -rf .git && git init -q -b $2 && git add -A && git -c user.name=github-actions -c user.email=41898282+github-actions[bot]@users.noreply.github.com commit -qm "$2" && git push -qf "https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY" $2
