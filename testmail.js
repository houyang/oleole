var nodemailer  = require("nodemailer");
/*
var user = 'ouyangyigong@gmail.com';//'donotreply@mail.ecollegeroad.org'
var pass = 'xxxx';//
var smtpTransport = nodemailer.createTransport( { 
    service: 'gmail',
    debug:true,
    auth: {
        user: user,
        pass: pass
    }
  });
  */
  //enabled from https://www.google.com/settings/security/lesssecureapps
var user = 'donotreply@mail.ecollegeroad.org'
var pass = '';//
var smtpTransport = nodemailer.createTransport( {
    host: "173.220.166.12",
    secureConnection: false, // use SSL
    port: 25, // port for secure SMTP
    ignoreTLS: true,
    auth: {
        user: user,
        pass: pass
    }
  });

console.log('before sending email from ' + user);
smtpTransport.sendMail({
    from    : 'hui<' + user + '>'
  , to      : 'hui_ouyang@hotmail.com'
  , subject : 'test mail ecollegeroad'
  , html    : 'This is a test mail from node mailer  '
}, function(err, res) {
    console.log(err, res);
});