const express = require('express');
const MongoClient = require('mongodb').MongoClient;
require('dotenv').config();

const app = express();


app.set('view engine', 'ejs');

// Middleware for parsing forms and JSON
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

let db;
let sessionsCollection;

// Connecting to DB using the .env variable
MongoClient.connect(process.env.MONGO_URI)
  .then(client => {
    console.log('Connected to Poker Database!');
    db = client.db('poker-tracker');
    sessionsCollection = db.collection('sessions');
  })
  .catch(error => console.error(error));

// Grabs all poker sessions and throws them into the template
app.get('/', (req, res) => {
  
  sessionsCollection.find().toArray()
    .then(results => {
      res.render('index.ejs', { pokerSessions: results });
    })
    .catch(error => {
      console.log(error);
      res.status(500).send("DB error");
    });
});

//Submits the html form data
app.post('/addSession', (req, res) => {
  
  const sessionData = {
    location: req.body.location,
    game: req.body.game,
    profit: Number(req.body.profit)
  };

  sessionsCollection.insertOne(sessionData)
    .then(result => {
      console.log('Session saved!');
      res.redirect('/');
    })
    .catch(error => console.error(error));
});

// Modifies the last played game of a specific type
app.put('/updateSession', (req, res) => {

  sessionsCollection.findOne({ location: req.body.location })
    .then(foundItem => {
      if (!foundItem) {
        return res.json('Session not found');
      }
      
      // Update it
      return sessionsCollection.findOneAndUpdate(
        { location: req.body.location },
        {
          $set: {
            profit: Number(req.body.newProfit)
          }
        }
      );
    })
    .then(result => {
      res.json('Success updating profit!');
    })
    .catch(error => console.error(error));
});

//Deletes an entry by its location name
app.delete('/deleteSession', (req, res) => {
  sessionsCollection.deleteOne({ location: req.body.location })
    .then(result => {
      if (result.deletedCount === 0) {
        return res.json('No session to delete');
      }
      res.json('Deleted poker session successfully');
    })
    .catch(error => console.error(error));
});

//Listen on port
app.listen(process.env.PORT || 3000, () => {
  console.log('Server is running on port 3000');
});