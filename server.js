const Hapi = require('@hapi/hapi');
const Inert = require('@hapi/inert');
const nodemailer = require('nodemailer');
require('dotenv').config();

const init = async () => {
    const server = Hapi.server({
        port: 3000,
        host: 'localhost'
    });

    await server.register(Inert);

    server.route({
        method: 'GET',
        path: '/{param*}',
        handler: {
            directory: {
                path: 'public',
                redirectToSlash: true,
                index: true,
            }
        }
    });

    server.route({
        method: 'POST',
        path: '/api/contact',
        handler: async (request, h) => {
            const { name, email, phone, message } = request.payload;

            if (!name || !email || !message) {
                return h.response({ error: 'Будь ласка, заповніть всі обов\'язкові поля' }).code(400);
            }

            const transporter = nodemailer.createTransport({
                host: 'smtp-relay.brevo.com',
                port: 587,
                secure: false,
                auth: {
                    user: process.env.BREVO_SMTP_USER,
                    pass: process.env.BREVO_SMTP_PASS
                }
            });

            try {
                try {
                await transporter.sendMail({
                    from: 'kutusha1968@gmail.com',
                    to: process.env.RECEIVER_EMAIL,
                    replyTo: email,
                    subject: `Нове повідомлення від ${name}`,
                    text: `Ім'я: ${name}\nEmail: ${email}\nТелефон: ${phone || 'Не вказано'}\nПовідомлення:\n${message}`,
                });

                return h.response({ success: 'Повідомлення успішно відправлено!' }).code(200);
            } catch (error) {
                console.error('Помилка відправки:', error);
                return h.response({ error: 'Помилка при відправленні листа' }).code(500);
            }
            } catch (error) {
                console.error('Помилка відправки:', error);
                return h.response({ error: 'Помилка при відправленні листа' }).code(500);
            }
        }
    });

    await server.start();
    console.log('Сервер запущено за адресою: %s', server.info.uri);
};

process.on('unhandledRejection', (err) => {
    console.log(err);
    process.exit(1);
});

init();