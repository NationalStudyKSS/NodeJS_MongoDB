const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs');
const http = require('http');

const app = express();
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/mydb').then(() => console.log("mydb Connected!"));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

var userData = mongoose.model('users', {
	userId: String,
	userPw: String,
	gold: Number,
	score: Number,
	ProfileImage: String,
	Time: Date
});



app.get('/', (req, res) => {
	res.send("NodeJS NoSQL MongoDB Server is Running...");
});

app.post('/test', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let userId = req.body.userId;
			let userPw = req.body.userPw;
			res.send('Received userId :: ' + userId + '\n' + 'Received userPw :: ' + userPw);
		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/new', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let id = req.body.userId;
			let pw = req.body.userPw;
			let newUser = new userData({
				userId: id,
				userPw: pw,
				gold: 100,
				score: 0,
				ProfileImage: "",
				Time: Date.now()
			});

			newUser.save()
				.then(result => res.send("SignIn Success"))
				.catch(err => {
					console.error("Save Error:", err);
					res.status(500).send("Failed to save user");
				});

		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/checkid', function (req, res) {
	if (req.body?.userId) {
		let id = req.body.userId;
		console.log("Checking ID:", id);

		userData.exists({ userId: id })
			.then(exists => {
				if (exists) {
					res.send("Exist");
				} else {
					res.send("Not Exist");
				}
			})
			.catch(err => {
				console.error("Find Error:", err);
				res.status(500).send("Error checking ID");
			});
	} else {
		res.send('userId is null...');
	}
});

app.post('/login', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let id = req.body.userId;
			let pw = req.body.userPw;
			let userInfo = userData.findOne({ userId: id });
			console.log(userInfo);
			console.log("Attempting login for ID:", id);

			userInfo.then(function (doc) {
				console.log(doc);
				if (doc.userPw === pw) {
					res.send("Login Success");
				}
				else {
					res.send("Login Fail");
				}
			});
		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/select', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let id = req.body.userId;
			let userInfo = userData.findOne({ userId: id });

			userInfo.then(function (doc) {
				console.log(doc);

				let data = [{
					"score" : doc.score,
					"gold": doc.gold, 
					"ProfileImage": doc.ProfileImage
				}];
				res.send(data);
			});
		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/update', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let id = req.body.userId;
			let reqScore = req.body.score;
			let reqGold = req.body.gold;
            let time = Date.now();

			userData.findOneAndUpdate(
				{ userId: id },
				{ score: reqScore, gold: reqGold, Time: time }).then(() => res.send("Update Success")
			);
		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/delete', function (req, res, err) {
	if (req !== null) {
		if (req.body.userId !== null) {
			let id = req.body.userId;

			userData.findOneAndDelete(
				{ userId: id }).then(() => res.send("Delete Success"));
		}
		else {
			res.send('userId is null...');
		}
	}
	else {
		res.send(err);
	}
});

app.post('/getranking', function (req, res, err) {
	let rankingInfo = userData.find({
	},
		{ userId: 1, score: 1, ProfileImage: 1 }).sort({ score: -1 }).limit(10);

	rankingInfo.then(function (doc) {
        res.send(doc);
	})
});

app.post('/profile', function (req, res, err) {
	let filePath = 'CDN/' + req.body.fileName;
	fs.readFile(filePath, function (err, data) {
		res.writeHead(200, { 'Content-Type': 'image/png' });
		res.write(data);
		res.end();
	});
});

//app.post('/profile', function (req, res) {
//	const path = require('path');
//	let filePath = path.join(__dirname, 'CDN', req.body.fileName);

//	res.sendFile(filePath, function (err) {
//		if (err) {
//			console.error("SendFile Error:", err);
//			res.status(404).send("File not found");
//		}
//	});
//});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
	console.log(`MongoDB CRUD Server is Running on port ${PORT}...`);
});