// CONNECT AND TRY TO WRITE QUERIES FROM VS CODE

// Create:
// 1.Add a new listing with the following details: { name: "Cozy Cabin", city: "Denver", price: 120, bedrooms: 2, amenities: ["Wi-Fi", "Kitchen"], review_scores: { guest_satisfaction: 95 } }.
db.listingsAndReviews.insertOne({
  name: "Cozy Cabin",
  city: "Denver",
  price: 120,
  bedrooms: 2,
  amenities: ["Wi-Fi", "Kitchen"],
  review_scores: { guest_satisfaction: 95 },
});
// 2.Add multiple listings in a single operation for different cities, ensuring each has unique amenities.
db.listingsAndReviews.insertMany([
  {
    name: "List1",
    city: "New york",
    price: 182,
    bedrooms: 2,
    amenities: ["Wi-Fi"],
    review_scores: { guest_satisfaction: 95 },
  },
  {
    name: "List2",
    city: "Chicago",
    price: 120,
    bedrooms: 4,
    amenities: ["TV"],
    review_scores: { guest_satisfaction: 95 },
  },
  {
    name: "List3",
    city: "Nevada",
    price: 120,
    bedrooms: 3,
    amenities: ["Swimming pool"],
    review_scores: { guest_satisfaction: 95 },
  },
]);
// ----------------------------------------------------------------------------------------------------------
// Read:
// 1.Retrieve all listings in "San Francisco" with a price less than $150.
db.listingsAndReviews.find({
  "address.city": "San Francisco",
  price: { $lt: 150 },
});

// 2.Find all listings with more than 3 bedrooms and at least 2 bathrooms.
db.listingsAndReviews.find(
  {
    bedrooms: { $gt: 3 },
    bathrooms: { $gte: 2 },
  },
  {
    name: 1, // projection - just to retrieve specific fields instead of all
    bedrooms: 1,
    bathrooms: 1,
  }
);

// 3.Retrieve a listing by its specific _id.
db.listingsAndReviews.find({
  _id: "12104860",
});

// 4.Count the number of listings in "Paris" with a review score greater than 90.
db.listingsAndReviews.countDocuments({
  "address.city": "Paris",
  "review_scores.review_score": { $gt: 90 },
});

// ----------------------------------------------------------------------------------------------------------
// Update:
// 1.Update all listings in "New York" to add "Breakfast Included" to their amenities.
db.listingsAndReviews.updateMany(
  { "address.city": "New York" },
  { $addToSet: { amenities: "Breakfast Included" } }
);

// 2.Change the price of a specific listing (by _id) to $200.
db.listingsAndReviews.updateOne({ _id: "10006546" }, { $set: { price: 200 } });

// 3.Increase the price of all listings in "Miami" by 15%.
db.listingsAndReviews.updateMany(
  { "address.city": "Miami" },
  { $mul: { price: 1.15 } }
);

// ----------------------------------------------------------------------------------------------------------
// Delete:
// 1.Remove all listings with a price greater than $500.
db.listingsAndReviews.deleteMany({
  price: { $gt: 500 },
});

// 2.Delete a specific listing by its _id.
db.listingsAndReviews.deleteOne({
  _id: "10006546",
});

// ----------------------------------------------------------------------------------------------------------
// 1.Retrieve all listings where the price is greater than $200.
db.listingsAndReviews.find({
  price: { $gt: 200 },
});

// 2.Find all listings with a specific amenity, such as "Wi-Fi."
db.listingsAndReviews.find({
  amenities: "Wi-Fi",
});

// 3.Retrieve the 5 most expensive listings sorted by price in descending order.
db.listingsAndReviews.find({}).sort({ price: -1 }).limit(5);

// 4.Count the total number of listings in a specific country.
db.listingsAndReviews.count({
  "address.country": "United States",
});

// 5.Find listings where the number of bedrooms is between 2 and 5 and the number of bathrooms is at least 2.
db.listingsAndReviews.find({
  bedrooms: { $gte: 2, $lte: 5 },
  bathrooms: { $gte: 2 },
});

// 6.Retrieve all listings with a review score greater than 90 but less than 100.
db.listingsAndReviews.find({
  "review_scores.review_score": { $gt: 90, $lt: 100 },
});

// 7.Find the total number of reviews for listings located in "New York."
db.listingsAndReviews.aggregate([
  { $match: { "address.city": "New York" } },
  { $unwind: "$reviews" },
  { $count: "total_reviews" },
]);

// 8.Retrieve all listings where the host's name is "John Doe."
db.listingsAndReviews.find({
  "host.host_name": "John Doe",
});

// 9.Update the price of all listings in "Los Angeles" to increase by 10%.
db.listingsAndReviews.updateMany(
  { "address.city": "Los Angeles" },
  { $mul: { price: 1.1 } }
);

// 10.Delete all listings where the property type is "Dorm."
db.listingsAndReviews.deleteMany({
  property_type: "Dorm",
});

// ----------------------------------------------------------------------------------------------------------
