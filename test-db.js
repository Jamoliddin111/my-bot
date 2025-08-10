const mongoose = require('mongoose');

mongoose.connect('mongodb+srv://krafthr:20030303@cluster0.i9vnk0w.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0')
  .then(() => {
    console.log('✅ MongoDB muvaffaqiyatli!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ MongoDB xatolik:', err);
    process.exit(1);
  });




