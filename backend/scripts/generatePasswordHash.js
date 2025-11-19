const bcrypt = require('bcryptjs');

async function generateHash(password) {
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  return hash;
}

async function main() {
  const password = process.argv[2] || 'admin123';
  const hash = await generateHash(password);
  console.log(`Password: ${password}`);
  console.log(`Hash: ${hash}`);
}

main().catch(console.error);

