#!/bin/bash
# fails if any atlas dist carries another atlas's title/description/og tags
cd ~
node australia-atlas/scripts/metacheck.mjs australia-atlas/dist "Australia" "lake district|windermere|fremantle|mauritania|ore train" || exit 1
node mauritania-atlas/scripts/metacheck.mjs mauritania-atlas/dist "Ore Train" "lake district|windermere|australia|fremantle" || exit 1
node lake-district/atlas/scripts/metacheck.mjs lake-district/atlas/dist "Lake District" "australia|fremantle|mauritania|ore train" || exit 1
node wa-expedition/atlas/scripts/metacheck.mjs wa-expedition/atlas/dist "Fremantle" "lake district|windermere|australia|mauritania|ore train" || exit 1
