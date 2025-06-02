#!/bin/bash

# Author : Vipul Dessai (1826)

read version <<< $(node -v)

if [ "${version:1:2}" != "22" ]; then
    echo "Please switch to Node.JS 22 using \`nvm use 22\`"
    exit 0
fi

if ! [ -d "./node_modules" ]; then
    read -p "Do you want to proceed? (Y/n): " confirmNodeInstall
    
    if [ $confirmNodeInstall == "n" ]; then
        exit 0
    fi

    npm i
fi

# clean up
rm -rf dist

npm run build:tsx
npm run build:webpack

if ls ./dist/src/lib.* 1> /dev/null 2>&1; then
    cp ./dist-resources/index.js ./dist-resources/index.mjs ./dist-resources/post-build.js ./dist

    cd ./dist

    node post-build.js

    # if local zip npm module is needed
    # npm pack

    rm post-build.js
else 
    exit 0
fi