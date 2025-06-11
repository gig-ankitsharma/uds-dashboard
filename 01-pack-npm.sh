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

    # NOTE: if local zip npm module is needed, then uncomment below line
    # npm pack

    rm post-build.js

    # manually copy all the css from `<project-root-folder>/src`
    # preserving the folder structure
    find ../src/ -type f -name "*.css" -exec cp --parents {} ./src/ \;

    # after all the files are copied by webpack, erase them
    # but why? 
    # because to make the css not conflict with the parent app css
    # the shipped npm module file uses the css from <project-root-folder>/dist/dist/style.css
    # which basically encapsulates the css
    # but since the files directly copied by webpack from the <project-root-folder>/src folder
    # exist the parent app webpack can use this copied css, which can interfere with the parent css
    # therefore just erase them
    # but why to copy them in the first place
    # to debug the files easily the folder/file structure is maintained in the shipped npm module
    # not copying them will create an error of missing file
    find ./src -type f -name "*.css" -exec truncate -s 0 {} \;

else 
    exit 0
fi