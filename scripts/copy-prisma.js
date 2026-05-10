const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetDir = path.join(__dirname, '../node_modules/.prisma');
const clientSourcePattern = path.join(__dirname, '../node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client');

function copyPrismaClient() {
  try {
    // Create target directory if it doesn't exist
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
      console.log('Created directory:', targetDir);
    }

    // On Windows, wildcards in paths are tricky for fs, so we'll use a shell glob or find the directory
    // Since we're in a Node script, we can just find the directory manually
    const pnpmDir = path.join(__dirname, '../node_modules/.pnpm');
    if (!fs.existsSync(pnpmDir)) {
      console.error('node_modules/.pnpm not found. Are you using pnpm?');
      return;
    }

    const dirs = fs.readdirSync(pnpmDir);
    const clientDirName = dirs.find(d => d.startsWith('@prisma+client@'));

    if (!clientDirName) {
      console.error('Could not find @prisma/client in .pnpm directory');
      return;
    }

    const source = path.join(pnpmDir, clientDirName, 'node_modules/.prisma/client');
    const destination = path.join(targetDir, 'client');

    if (!fs.existsSync(source)) {
      console.error('Source directory does not exist:', source);
      return;
    }

    // Remove existing destination if it exists to avoid errors
    if (fs.existsSync(destination)) {
        if (fs.lstatSync(destination).isDirectory()) {
            fs.rmSync(destination, { recursive: true, force: true });
        } else {
            fs.unlinkSync(destination);
        }
    }

    // Copy directory
    copyRecursiveSync(source, destination);
    console.log(`Successfully copied Prisma client from ${source} to ${destination}`);
  } catch (error) {
    console.error('Error copying Prisma client:', error.message);
    process.exit(1);
  }
}

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach(function(childItemName) {
      copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

copyPrismaClient();
