import path from "path";
import { glob } from "glob";
import CopyWebpackPlugin from "copy-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import { fileURLToPath } from "url";

const isProduction = process.env.NODE_ENV == "production";

const stylesHandler = MiniCssExtractPlugin.loader;

const __filename = fileURLToPath(import.meta.url); // get the resolved path to the file
const __dirname = path.dirname(__filename); // get the name of the directory

const config = {
  // Use glob to find all .tsx and .ts files in the src directory
  //   entry: glob.sync("./src/**/*.{ts,tsx}").reduce((entries, filePath) => {
  //     // Ensure each entry starts with './' to indicate a relative path
  //     const relativePath =
  //       "./" + path.relative("src", filePath).replace(/\.tsx?$/, "");
  //     entries[relativePath] = "./" + filePath;
  //     return entries;
  //   }, {}),
  //   output: {
  //     // Use a function to generate output file names based on original paths
  //     filename: (pathData) => {
  //       // Use .jsx for .tsx files and .js for .ts files
  //       return pathData.chunk.name.endsWith(".tsx") ? "[name].jsx" : "[name].js";
  //     },
  //     path: path.resolve(__dirname, "dist"), // Output directory
  //     clean: true, // Clean the output directory before emit
  //   },
  entry: "./src/lib.tsx",
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx", ".json"], // Resolve these extensions
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: [path.resolve(__dirname, "./tsx-file-handler.js")],
        exclude: /node_modules/,
      },
      {
        test: /\.css$/, // Handle CSS files
        use: ["style-loader", "css-loader"],
        exclude: /node_modules/,
      },
      {
        test: /\.(png|jpg|gif|svg|ttf|woff|woff2)$/, // Handle image and font files
        use: [
          {
            loader: "file-loader",
            options: {
              outputPath: "assets/", // Output path for assets
            },
          },
        ],
        exclude: /node_modules/,
      },
    ],
  },
  plugins: [
    new CopyWebpackPlugin({
      patterns: [
        {
          from: "src/**/*.css", // Copy CSS files from `src`
          to({ context, absoluteFilename }) {
            // Preserve folder structure for CSS files in `dist`
            return path.relative(context, absoluteFilename);
            // .replace(/^src\//, "");
          },
        },
      ],
    }),
  ],
  //   devtool: "source-map", // Enable source maps for easier debugging
};

export default () => {
  if (isProduction) {
    config.mode = "production";
  } else {
    config.mode = "development";
  }
  return config;
};
