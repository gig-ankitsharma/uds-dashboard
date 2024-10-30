import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";
import path from "path";
import { fileURLToPath } from "url";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import nodeExternals from "webpack-node-externals";

const isProduction = process.env.NODE_ENV == "production";

const __filename = fileURLToPath(import.meta.url); // get the resolved path to the file
const __dirname = path.dirname(__filename); // get the name of the directory

const config = {
  target: "node",
  entry: "./src/lib.tsx",
  output: {
    filename: "[name].[contenthash].js", // Output file naming pattern
    path: path.resolve(__dirname, "dist"), // Output directory
    clean: true, // Clean old build files on each build
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx", ".json"], // Resolve these extensions
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: ["ts-loader"],
        exclude: /node_modules/,
      },
      {
        test: /\.css$/, // Handle CSS files
        use: [MiniCssExtractPlugin.loader, "css-loader", "postcss-loader"],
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
  // Exclude React from the bundle
  externals: [
    {
      "*.css": "null",
    },
    nodeExternals({
      allowlist: [/^@mui\//], // Replace with any package you want to include
    }),
  ], // in order to ignore all modules in node_modules folder
  externalsPresets: {
    node: true, // in order to ignore built-in modules like path, fs, etc.
  },
  optimization: {
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/](@mui)[\\/]/, // Only include @mui
          name: "vendor", // Name of the vendor chunk
          chunks: "all", // Create this chunk for all entry points
        },
      },
    },
  },
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
    }),
    new MiniCssExtractPlugin({
      filename: "styles.css", // Output CSS file name
    }),
  ],
  devtool: "source-map", // Enable source maps for easier debugging
};

export default () => {
  if (isProduction) {
    config.mode = "production";
  } else {
    config.mode = "development";
  }
  return config;
};
