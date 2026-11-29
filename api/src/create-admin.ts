import {randomUUID, scryptSync, randomBytes} from 'node:crypto';
import {PrismaClient} from '@prisma/client';
import {createInterface} from 'node:readline/promises';

const db=new PrismaClient();
const prompt=createInterface({input:process.stdin,output:process.stdout});
try {
  const email=(await prompt.question('Admin email: ')).trim().toLowerCase();
  const password=await prompt.question('Password (12+ characters): ');
  if(!/^\S+@\S+\.\S+$/.test(email)||password.length<12)throw new Error('Invalid email or short password');
  const salt=randomBytes(16).toString('hex');
  const hash=`scrypt:${salt}:${scryptSync(password,salt,64).toString('hex')}`;
  await db.admin.upsert({where:{email},update:{passwordHash:hash,active:1},create:{id:randomUUID(),email,passwordHash:hash,active:1}});
  console.log('Admin ready');
} finally {prompt.close();await db.$disconnect()}
