const fs = require("fs");

const INDEX_FILE_NAME = "index.js";
const INDEX_FILE_VENDOR_NAME_HASH_REPLACE_PATTERN = "{{vendor-file-name}}";

async function begin() {
  function updateIndexFileContent(curContent) {
    return new Promise((res, rej) => {
      fs.readdir("./dist", (err, files) => {
        if (err) {
          rej(err);
        }

        const vendorFileNameWithHash = files
          .find((f) => f.indexOf("vendor.") > -1)
          .replace(/.js$/, "");

        curContent = curContent.replace(
          INDEX_FILE_VENDOR_NAME_HASH_REPLACE_PATTERN,
          vendorFileNameWithHash,
        );
        res(curContent);
      });
    });
  }

  try {
    const indexFileContent = await new Promise((res, rej) => {
      fs.readFile(INDEX_FILE_NAME, "utf8", (err, data) => {
        if (err) {
          rej(err);
        }

        res(data);
      });
    });

    const updatedIndexFileContent =
      await updateIndexFileContent(indexFileContent);

    await new Promise((res, rej) => {
      fs.writeFile(INDEX_FILE_NAME, updatedIndexFileContent, "utf8", (err) => {
        if (err) {
          rej(err);
        }

        res("File has been written");
      });
    });
  } catch (e) {
    console.log(e);
  }
}

begin();
