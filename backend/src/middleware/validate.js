function validate(schema, property = 'body') {
  return (req, _res, next) => {
    try {
      const parsed = schema.parse(req[property]);
      req[property] = parsed;
      next();
    } catch (err) {
      next(err);
    }
  };
}

module.exports = validate;
