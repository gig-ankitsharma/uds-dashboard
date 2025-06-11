const fs = require("node:fs");

const filesData = [
  ["index.js", 'require("./dist/${0}");'],
  ["index.mjs", 'import "./dist/${0}.js";'],
];
const INDEX_FILE_VENDOR_NAME_HASH_REPLACE_PATTERN = "// {{vendor-file-import}}";

async function begin() {
  function updateIndexFileContent(curContent, replaceText) {
    return new Promise((res, rej) => {
      fs.readdir("./dist", (err, files) => {
        if (err) {
          rej(err);
        }

        const venderFile = files.find((f) => f.indexOf("vendor.") > -1);

        if (venderFile) {
          const venderfileNameWithoutExtention = venderFile.replace(/.js$/, "");

          const importLineText = replaceText.replace(
            "${0}",
            venderfileNameWithoutExtention,
          );

          curContent = curContent.replace(
            INDEX_FILE_VENDOR_NAME_HASH_REPLACE_PATTERN,
            importLineText,
          );
        }

        res(curContent);
      });
    });
  }

  try {
    for (let i = 0; i < filesData.length; i++) {
      const [fileName, replaceText] = filesData[i];

      const indexFileContent = await new Promise((res, rej) => {
        fs.readFile(fileName, "utf8", (err, data) => {
          if (err) {
            rej(err);
          }

          res(data);
        });
      });

      const updatedIndexFileContent = await updateIndexFileContent(
        indexFileContent,
        replaceText,
      );

      await new Promise((res, rej) => {
        fs.writeFile(fileName, updatedIndexFileContent, "utf8", (err) => {
          if (err) {
            rej(err);
          }

          res("File has been written");
        });
      });
    }
  } catch (e) {
    console.log(e);
  }
}

begin();
