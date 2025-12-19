import { config } from "../config/config.js";

const globalerrorhandler = (err, req, res, next) => {
  const statuscode = err.statuscode || 500;

  return res.status(statuscode).json({
    message: err.message,
    errorStack: config.env === "development" ? err.stack : "",
  });
};

export default globalerrorhandler;
