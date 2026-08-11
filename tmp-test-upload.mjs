import { uploadMediaToCloudinary } from './services/storage/cloudinary-service.js';
import { configDotenv } from 'dotenv';
configDotenv({ path: '.env.local' });
const file = new File(['hello'], 'test.png', { type: 'image/png' });
try {
  const result = await uploadMediaToCloudinary({ file, type: 'profileImage', userId: 'demo' });
  console.log(JSON.stringify(result));
} catch (error) {
  console.error('ERROR', error.message);
  console.error(error.details || error.stack);
}
