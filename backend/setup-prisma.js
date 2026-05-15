import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function setupPrisma() {
  try {
    console.log('🔄 Generating Prisma Client...');
    await execAsync('npx prisma generate');
    console.log('✅ Prisma Client generated successfully!');
    
    console.log('🔄 Running migrations...');
    await execAsync('npx prisma migrate deploy');
    console.log('✅ Migrations completed!');
    
    console.log('\n✨ Setup complete! You can now start the server with: npm run dev');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

setupPrisma();
