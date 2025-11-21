const app = require('./app');
const env = require('./config/env');

app.listen(env.PORT, () => {
  console.log(`API server listening on port ${env.PORT}`);
});
