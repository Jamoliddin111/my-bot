const TelegramBot = require('node-telegram-bot-api');
const mongoose = require('mongoose');
require('dotenv').config(); // .env faylini o'qish

  const TOKEN = '8288603393:AAHogZO5EbmKzDtMNrXlHdsCpkF-I1BWARQ';
  // Kanal ID (@ belgisisiz, masalan: -1001234567890)
  const CHANNEL_ID = '-1002884890106E';
  // Admin chat ID (xatoliklar uchun)
  const ADMIN_CHAT_ID = 'YOUR_ADMIN_CHAT_ID_HERE';
  const bot = new TelegramBot(TOKEN, { polling: true });
  
  // MongoDB connection
  
 mongoose.connect('mongodb+srv://krafthr:20030303@cluster0.i9vnk0w.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    ssl: true,
    tlsAllowInvalidCertificates: true,
    retryWrites: true,
    w: 'majority',
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000
});

// MongoDB connection events
mongoose.connection.on('connected', () => {
    console.log('✅ MongoDB ulanish muvaffaqiyatli!');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB xatolik:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('⚠️ MongoDB uzildi');
});

// User schema
const userSchema = new mongoose.Schema({
    telegramId: { type: Number, required: true, unique: true },
    language: { type: String, default: null },
    currentQuestion: { type: Number, default: 0 },
    responses: {
        position: String,
        fullName: String,
        birthDate: String,
        mobilePhone: String,
        additionalPhone: String,
        maritalStatus: String,
        address: String,
        criminalRecord: String,
        livingWithFamily: String,
        education: String,
        workExperience: String,
        previousSalary: String,
        shiftWork: String,
        allergies: String,
        physicalLimitations: String,
        confirmation: Boolean
    },
    completedAt: { type: Date, default: null },
    createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);

// Savollar
const questions = {
    uzb: [
        "So'rovnomani qaysi bo'sh ish o'rniga topshirmoqchisiz?\n\n1️⃣ Stanok operator\n2️⃣ Qadoqlovchi\n\nRaqamni kiriting:",
        "Familiyangiz, Ismingiz, Sharifingiz:",
        "Tug'ilgan sanangiz (DD.MM.YYYY formatida):",
        "Mobil telefon raqami:",
        "Qo'shimcha telefon raqami (ixtiyoriy):",
        "Oilaviy holatingiz:\n\n1️⃣ Oilali\n2️⃣ Oila qurmagan\n3️⃣ Ajrashgan\n\nRaqamni kiriting:",
        "Yashash manzilingiz:",
        "Sudlanganlikning mavjudligi:\n\n1️⃣ Ha\n2️⃣ Yo'q\n\nRaqamni kiriting:",
        "Toshkentda oilangiz bilan birga yashaysizmi?\n\n1️⃣ Ha\n2️⃣ Yo'q\n\nRaqamni kiriting:",
        "O'quv muassasasi:\n\n1️⃣ O'qimayman\n2️⃣ Universitetda o'qiman\n3️⃣ Maktabda o'qiman\n4️⃣ Universitetni bitirganman\n\nRaqamni kiriting:",
        "Mehnat faoliyati (eng oxirgi tajriba):",
        "Oldingi ish joyingizdagi maoshingiz:",
        "Smenali ishga munosabatingiz:\n\n1️⃣ Roziman\n2️⃣ Noroziman\n3️⃣ Faqat noch ishlay olaman\n4️⃣ Faqat kun ishlay olaman\n5️⃣ Ikkala smenada ham ishlay olaman\n\nRaqamni kiriting:",
        "Changga yoki kraskaga allergiyangiz bormi?\n\n1️⃣ Ha\n2️⃣ Yo'q\n\nRaqamni kiriting:",
        "Yuk ko'tarishni talab qiluvchi ishlarni bajarishingizga to'sqinlik qiladigan holatlaringiz bormi?\n\n1️⃣ Ha\n2️⃣ Yo'q\n\nRaqamni kiriting:",
        "Anketani tasdiqlaysizmi?\n\n1️⃣ Tasdiqlayman\n2️⃣ Tasdiqlamayman\n\nRaqamni kiriting:"
    ],
    rus: [
        "На какую вакантную должность Вы подаёте анкету?\n\n1️⃣ Оператор станка\n2️⃣ Упаковщица\n\nВведите номер:",
        "Фамилия, Имя, Отчество:",
        "Дата рождения (в формате ДД.ММ.ГГГГ):",
        "Мобильный телефон:",
        "Дополнительный телефон (необязательно):",
        "Семейное положение:\n\n1️⃣ Женат/замужем\n2️⃣ Холост/не замужем\n3️⃣ Разведён(а)\n\nВведите номер:",
        "Адрес проживания:",
        "Наличие судимости:\n\n1️⃣ Да\n2️⃣ Нет\n\nВведите номер:",
        "Вы проживаете в Ташкенте вместе с семьёй?\n\n1️⃣ Да\n2️⃣ Нет\n\nВведите номер:",
        "Учебное заведение:\n\n1️⃣ Не учусь\n2️⃣ Учусь в университете\n3️⃣ Учусь в школе\n4️⃣ Окончил(а) университет\n\nВведите номер:",
        "Трудовая деятельность (самый актуальный опыт):",
        "Ваша заработная плата на предыдущем месте работы:",
        "Отношение к работе по сменам:\n\n1️⃣ Согласен(на)\n2️⃣ Не согласен(на)\n3️⃣ Могу работать только ночью\n4️⃣ Могу работать только днём\n5️⃣ Могу работать в обе смены\n\nВведите номер:",
        "У вас есть аллергия на пыль или краску?\n\n1️⃣ Да\n2️⃣ Нет\n\nВведите номер:",
        "Есть ли у вас ограничения для работы, связанной с подъёмом грузов?\n\n1️⃣ Да\n2️⃣ Нет\n\nВведите номер:",
        "Подтверждаете анкету?\n\n1️⃣ Подтверждаю\n2️⃣ Не подтверждаю\n\nВведите номер:"
    ]
};

// Javoblar variantlari
const answerOptions = {
    uzb: {
        position: ['Stanok operator', 'Qadoqlovchi'],
        maritalStatus: ['Oilali', 'Oila qurmagan', 'Ajrashgan'],
        yesNo: ['Ha', "Yo'q"],
        education: ["O'qimayman", "Universitetda o'qiman", "Maktabda o'qiman", "Universitetni bitirganman"],
        shiftWork: ['Roziman', 'Noroziman', 'Faqat noch ishlay olaman', 'Faqat kun ishlay olaman', 'Ikkala smenada ham ishlay olaman'],
        confirmation: ['Tasdiqlayman', 'Tasdiqlamayman']
    },
    rus: {
        position: ['Оператор станка', 'Упаковщица'],
        maritalStatus: ['Женат/замужем', 'Холост/не замужем', 'Разведён(а)'],
        yesNo: ['Да', 'Нет'],
        education: ['Не учусь', 'Учусь в университете', 'Учусь в школе', 'Окончил(а) университет'],
        shiftWork: ['Согласен(на)', 'Не согласен(на)', 'Могу работать только ночью', 'Могу работать только днём', 'Могу работать в обе смены'],
        confirmation: ['Подтверждаю', 'Не подтверждаю']
    }
};

// Bot ishga tushganda
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;

    try {
        let user = await User.findOne({ telegramId: userId });
        if (!user) {
            user = new User({ telegramId: userId });
            await user.save();
        }

        const welcomeMessage = `
🇺🇿 **Tilni tanlang** / 🇷🇺 **Выберите язык**

1️⃣ O'zbekcha (UZB)
2️⃣ Русский (RUS)

Raqamni kiriting / Введите номер:
        `;

        bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
    } catch (error) {
        console.error('Start error:', error);
        bot.sendMessage(chatId, 'Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    }
});

// Xabarlarni qayta ishlash
bot.on('message', async (msg) => {
    if (msg.text === '/start') return;

    const chatId = msg.chat.id;
    const userId = msg.from.id;
    const text = msg.text;

    try {
        let user = await User.findOne({ telegramId: userId });
        if (!user) {
            user = new User({ telegramId: userId });
            await user.save();
        }

        // Til tanlash
        if (!user.language) {
            console.log(`User ${userId} tanladi: ${text}`);
            
            if (text === '1') {
                user.language = 'uzb';
                user.currentQuestion = 0;
                await user.save();
                
                console.log(`User ${userId} language set to: ${user.language}`);
                
                const warningMessage = "⚠️ **DIQQAT:**\nSizning nomzodingizni ko'rib chiqish uchun so'rovnomani to'liq va to'g'ri to'ldirishingiz zarur. Agar sizning nomzodingiz bizni qiziqtirsa, 3 ish kuni ichida siz bilan bog'lanamiz.\n\n";
                
                bot.sendMessage(chatId, warningMessage + questions.uzb[0], { parse_mode: 'Markdown' });
            } else if (text === '2') {
                user.language = 'rus';
                user.currentQuestion = 0;
                await user.save();
                
                console.log(`User ${userId} language set to: ${user.language}`);
                
                const warningMessage = "⚠️ **ВНИМАНИЕ:**\nДля рассмотрения вашей кандидатуры необходимо полностью и корректно заполнить анкету. В случае заинтересованности в вашей кандидатуре, мы свяжемся с вами в течение 3 рабочих дней.\n\n";
                
                bot.sendMessage(chatId, warningMessage + questions.rus[0], { parse_mode: 'Markdown' });
            } else {
                bot.sendMessage(chatId, 'Iltimos, 1 yoki 2 raqamini kiriting / Пожалуйста, введите 1 или 2');
            }
            return;
        }

        // Anketani to'ldirish
        if (user.currentQuestion < questions[user.language].length) {
            const currentQ = user.currentQuestion;
            
            // Javobni saqlash
            switch (currentQ) {
                case 0:
                    if (['1', '2'].includes(text)) {
                        user.responses.position = answerOptions[user.language].position[parseInt(text) - 1];
                    } else {
                        const errorMsg = user.language === 'uzb' ? 'Iltimos, 1 yoki 2 ni tanlang' : 'Пожалуйста, выберите 1 или 2';
                        bot.sendMessage(chatId, errorMsg);
                        return;
                    }
                    break;
                case 1:
                    user.responses.fullName = text;
                    break;
                case 2:
                    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(text)) {
                        const errorMsg = user.language === 'uzb' ? 
                            'Iltimos, DD.MM.YYYY formatida kiriting (masalan: 15.03.1990)' : 
                            'Пожалуйста, введите в формате ДД.ММ.ГГГГ (например: 15.03.1990)';
                        bot.sendMessage(chatId, errorMsg);
                        return;
                    }
                    user.responses.birthDate = text;
                    break;
                case 3:
                    if (!/^\+?\d{9,15}$/.test(text.replace(/\s/g, ''))) {
                        const errorMsg = user.language === 'uzb' ? 
                            'Iltimos, to\'g\'ri telefon raqam kiriting' : 
                            'Пожалуйста, введите корректный номер телефона';
                        bot.sendMessage(chatId, errorMsg);
                        return;
                    }
                    user.responses.mobilePhone = text;
                    break;
                case 4:
                    user.responses.additionalPhone = text;
                    break;
                case 5:
                    if (['1', '2', '3'].includes(text)) {
                        user.responses.maritalStatus = answerOptions[user.language].maritalStatus[parseInt(text) - 1];
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1, 2 yoki 3 ni tanlang' : 'Пожалуйста, выберите 1, 2 или 3');
                        return;
                    }
                    break;
                case 6:
                    user.responses.address = text;
                    break;
                case 7:
                case 8:
                    if (['1', '2'].includes(text)) {
                        const value = answerOptions[user.language].yesNo[parseInt(text) - 1];
                        if (currentQ === 7) user.responses.criminalRecord = value;
                        if (currentQ === 8) user.responses.livingWithFamily = value;
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1 yoki 2 ni tanlang' : 'Пожалуйста, выберите 1 или 2');
                        return;
                    }
                    break;
                case 9:
                    if (['1', '2', '3', '4'].includes(text)) {
                        user.responses.education = answerOptions[user.language].education[parseInt(text) - 1];
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1, 2, 3 yoki 4 ni tanlang' : 'Пожалуйста, выберите 1, 2, 3 или 4');
                        return;
                    }
                    break;
                case 10:
                    user.responses.workExperience = text;
                    break;
                case 11:
                    user.responses.previousSalary = text;
                    break;
                case 12:
                    if (['1', '2', '3', '4', '5'].includes(text)) {
                        user.responses.shiftWork = answerOptions[user.language].shiftWork[parseInt(text) - 1];
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1, 2, 3, 4 yoki 5 ni tanlang' : 'Пожалуйста, выберите 1, 2, 3, 4 или 5');
                        return;
                    }
                    break;
                case 13:
                case 14:
                    if (['1', '2'].includes(text)) {
                        const value = answerOptions[user.language].yesNo[parseInt(text) - 1];
                        if (currentQ === 13) user.responses.allergies = value;
                        if (currentQ === 14) user.responses.physicalLimitations = value;
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1 yoki 2 ni tanlang' : 'Пожалуйста, выберите 1 или 2');
                        return;
                    }
                    break;
                case 15:
                    if (['1', '2'].includes(text)) {
                        user.responses.confirmation = text === '1';
                        if (text === '1') {
                            user.completedAt = new Date();
                            await user.save();
                            // Anketa tugallandi - tilga qarab xabar
                            const summaryMessage = user.language === 'uzb' ? 
                                '✅ **Anketa muvaffaqiyatli to\'ldirildi!**\n\nSizning ma\'lumotlaringiz qayta ko\'rib chiqiladi va agar nomzodingiz bizni qiziqtirsa, 3 ish kuni ichida siz bilan bog\'lanamiz.\n\nRahmat!' :
                                '✅ **Анкета успешно заполнена!**\n\nВаши данные будут рассмотрены и в случае заинтересованности в вашей кандидатуре, мы свяжемся с вами в течение 3 рабочих дней.\n\nСпасибо!';
                            bot.sendMessage(chatId, summaryMessage, { parse_mode: 'Markdown' });
                            // Kanalga yuborish
                            await sendToChannel(user);
                            console.log('Yangi anketa to\'ldirildi:', user.responses);
                            return;
                        } else {
                            // Rad etildi - tilga qarab xabar
                            const rejectionMessage = user.language === 'uzb' ?
                                'Anketa tasdiqlanmadi. Qaytadan boshlash uchun /start buyrug\'ini yuboring.' :
                                'Анкета не подтверждена. Для повторного заполнения отправьте команду /start.';
                            bot.sendMessage(chatId, rejectionMessage);
                            // Foydalanuvchi ma'lumotlarini reset qilish
                            user.language = null;
                            user.currentQuestion = 0;
                            user.responses = {};
                            await user.save();
                            return;
                        }
                    } else {
                        bot.sendMessage(chatId, user.language === 'uzb' ? 'Iltimos, 1 yoki 2 ni tanlang' : 'Пожалуйста, выберите 1 или 2');
                        return;
                    }
                    break;
            }

            user.currentQuestion++;
            await user.save();

            // Keyingi savolni yuborish
            if (user.currentQuestion < questions[user.language].length) {
                bot.sendMessage(chatId, questions[user.language][user.currentQuestion]);
            }
        }

    } catch (error) {
        console.error('Message handling error:', error);
        bot.sendMessage(chatId, 'Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    }
});

// Admin komandasi - barcha anketalarni ko'rish
bot.onText(/\/admin_surveys/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        const surveys = await User.find({ completedAt: { $ne: null } }).sort({ completedAt: -1 });
        
        if (surveys.length === 0) {
            bot.sendMessage(chatId, 'Hozircha hech qanday anketa to\'ldirilmagan.');
            return;
        }

        for (const survey of surveys) {
            const summary = `
📋 **Anketa #${survey._id.toString().slice(-6)}**
👤 **F.I.O:** ${survey.responses.fullName}
💼 **Lavozim:** ${survey.responses.position}
📱 **Telefon:** ${survey.responses.mobilePhone}
📅 **Tug'ilgan sana:** ${survey.responses.birthDate}
🏠 **Manzil:** ${survey.responses.address}
📚 **Ta'lim:** ${survey.responses.education}
💰 **Oldingi maosh:** ${survey.responses.previousSalary}
⏰ **To'ldirilgan vaqt:** ${survey.completedAt.toLocaleString('uz-UZ')}
            `;
            
            await bot.sendMessage(chatId, summary, { parse_mode: 'Markdown' });
        }
        
    } catch (error) {
        console.error('Admin surveys error:', error);
        bot.sendMessage(chatId, 'Xatolik yuz berdi.');
    }
});

// Kanalga anketa yuborish funksiyasi
async function sendToChannel(user) {
    try {
        const responses = user.responses;
        
        // Foydalanuvchi tiliga qarab kanal xabarini tanlash
        const channelMessage = user.language === 'uzb' ? `
🆕 **YANGI ANKETA**

👤 **F.I.O:** ${responses.fullName}
💼 **Lavozim:** ${responses.position}
📅 **Tug'ilgan sana:** ${responses.birthDate}
📱 **Telefon:** ${responses.mobilePhone}
${responses.additionalPhone ? `📞 **Qo'shimcha tel:** ${responses.additionalPhone}` : ''}
💍 **Oilaviy holat:** ${responses.maritalStatus}
🏠 **Manzil:** ${responses.address}
⚖️ **Sudlanganlik:** ${responses.criminalRecord}
🏘️ **Oila bilan yashaydi:** ${responses.livingWithFamily}
📚 **Ta'lim:** ${responses.education}
💼 **Ish tajribasi:** ${responses.workExperience}
💰 **Oldingi maosh:** ${responses.previousSalary}
⏰ **Smena ishi:** ${responses.shiftWork}
🤧 **Allergiya:** ${responses.allergies}
🏋️ **Jismoniy cheklov:** ${responses.physicalLimitations}

📊 **ID:** #${user._id.toString().slice(-6)}
🕐 **Vaqt:** ${user.completedAt.toLocaleString('uz-UZ')}
        ` : `
🆕 **НОВАЯ АНКЕТА**

👤 **Ф.И.О:** ${responses.fullName}
💼 **Должность:** ${responses.position}
📅 **Дата рождения:** ${responses.birthDate}
📱 **Телефон:** ${responses.mobilePhone}
${responses.additionalPhone ? `📞 **Доп. телефон:** ${responses.additionalPhone}` : ''}
💍 **Семейное положение:** ${responses.maritalStatus}
🏠 **Адрес:** ${responses.address}
⚖️ **Судимость:** ${responses.criminalRecord}
🏘️ **Проживает с семьёй:** ${responses.livingWithFamily}
📚 **Образование:** ${responses.education}
💼 **Опыт работы:** ${responses.workExperience}
💰 **Предыдущая зарплата:** ${responses.previousSalary}
⏰ **Сменная работа:** ${responses.shiftWork}
🤧 **Аллергия:** ${responses.allergies}
🏋️ **Физические ограничения:** ${responses.physicalLimitations}

📊 **ID:** #${user._id.toString().slice(-6)}
🕐 **Время:** ${user.completedAt.toLocaleString('ru-RU')}
        `;

        await bot.sendMessage(CHANNEL_ID, channelMessage, { parse_mode: 'Markdown' });
        console.log('Kanalga yuborildi:', user.telegramId);
        
    } catch (error) {
        console.error('Kanalga yuborishda xatolik:', error);
        // Admin'ga xatolik haqida xabar yuborish
        if (ADMIN_CHAT_ID && ADMIN_CHAT_ID !== 'YOUR_ADMIN_CHAT_ID_HERE') {
            try {
                await bot.sendMessage(ADMIN_CHAT_ID, `❌ Kanalga yuborishda xatolik:\n${error.message}`);
            } catch (adminError) {
                console.error('Admin ga xabar yuborishda xatolik:', adminError);
            }
        }
    }
}

// Foydalanuvchi ma'lumotlarini reset qilish
bot.onText(/\/reset/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id;
    
    try {
        await User.deleteOne({ telegramId: userId });
        bot.sendMessage(chatId, '🔄 Ma\'lumotlaringiz tozalandi. Qaytadan /start buyrug\'ini yuboring.');
    } catch (error) {
        console.error('Reset error:', error);
        bot.sendMessage(chatId, 'Xatolik yuz berdi.');
    }
});

// Test komandasi - kanal ID ni tekshirish
bot.onText(/\/test_channel/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        const testMessage = `🧪 **Test xabar**\n\nBu xabar bot tomonidan yuborildi.\nVaqt: ${new Date().toLocaleString('uz-UZ')}`;
        
        await bot.sendMessage(CHANNEL_ID, testMessage, { parse_mode: 'Markdown' });
        bot.sendMessage(chatId, '✅ Kanalga test xabar yuborildi!');
        
    } catch (error) {
        console.error('Test channel error:', error);
        bot.sendMessage(chatId, `❌ Xatolik: ${error.message}`);
    }
});

// Chat ID ni olish uchun
bot.onText(/\/get_id/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, `Sizning chat ID: \`${chatId}\``, { parse_mode: 'Markdown' });
});

// Database holatini tekshirish
bot.onText(/\/db_status/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        const dbState = mongoose.connection.readyState;
        const states = {
            0: '❌ Uzilgan (Disconnected)',
            1: '✅ Ulangan (Connected)', 
            2: '🔄 Ulanmoqda (Connecting)',
            3: '⚠️ Uzilmoqda (Disconnecting)'
        };
        
        const userCount = await User.countDocuments();
        const completedSurveys = await User.countDocuments({ completedAt: { $ne: null } });
        
        const statusMessage = `
📊 **DATABASE HOLATI**

🔗 **Ulanish:** ${states[dbState]}
👥 **Jami foydalanuvchilar:** ${userCount}
✅ **Tugallangan anketalar:** ${completedSurveys}
📝 **Jarayonda:** ${userCount - completedSurveys}

🕐 **Server vaqti:** ${new Date().toLocaleString('uz-UZ')}
        `;
        
        bot.sendMessage(chatId, statusMessage, { parse_mode: 'Markdown' });
        
    } catch (error) {
        console.error('Database status error:', error);
        bot.sendMessage(chatId, `❌ Xatolik: ${error.message}`);
    }
});

// MongoDB ni test qilish
bot.onText(/\/test_db/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        const testUser = new User({ 
            telegramId: 999999999,
            language: 'test'
        });
        
        await testUser.save();
        const foundUser = await User.findOne({ telegramId: 999999999 });
        if (foundUser) {
            await User.deleteOne({ telegramId: 999999999 });
            bot.sendMessage(chatId, '✅ MongoDB muvaffaqiyatli ishlayapti!');
        }
        
    } catch (error) {
        console.error('❌ MongoDB test xatoligi:', error);
        bot.sendMessage(chatId, `❌ MongoDB xatolik:\n${error.message}`);
    }
});

// Barcha foydalanuvchilarni tozalash (faqat development uchun)
bot.onText(/\/clear_all/, async (msg) => {
    const chatId = msg.chat.id;
    
    try {
        await User.deleteMany({});
        bot.sendMessage(chatId, '🗑️ Barcha foydalanuvchi ma\'lumotlari tozalandi.');
    } catch (error) {
        console.error('Clear all error:', error);
        bot.sendMessage(chatId, 'Xatolik yuz berdi.');
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('Bot to\'xtatilmoqda...');
    bot.stopPolling();
    mongoose.connection.close();
    process.exit(0);
});