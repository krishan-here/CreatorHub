import dotenv from 'dotenv';
dotenv.config();

const { default: app } = await import('./app.js');

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`CreatorHub server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});
