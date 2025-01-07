import { scan } from "sonarqube-scanner";

scan(
  {
    options: {},
  },
  (error) => {
    if (error) {
      console.error(error);
    }
    process.exit();
  },
);
