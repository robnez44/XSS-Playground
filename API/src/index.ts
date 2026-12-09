import 'dotenv/config'
import app from "./app"
import getConnection from './config/dbConnection';

getConnection();
console.log('Server starting');

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
