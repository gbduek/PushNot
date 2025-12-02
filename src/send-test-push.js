// Place this in your project root for testing
const fetch = require("node-fetch"); // Install with: npm install node-fetch

async function sendTestNotification(expoPushToken) {
	const message = {
		to: expoPushToken,
		sound: "default",
		title: "Test from Script",
		body: "This push notification was sent from a test script!",
		data: { test: "data", timestamp: new Date().toISOString() },
	};

	const response = await fetch("https://exp.host/--/api/v2/push/send", {
		method: "POST",
		headers: {
			Accept: "application/json",
			"Accept-encoding": "gzip, deflate",
			"Content-Type": "application/json",
		},
		body: JSON.stringify(message),
	});

	const result = await response.json();
	console.log("Result:", result);
}

// Replace with your actual token from the app
const YOUR_EXPO_PUSH_TOKEN = "YOUR_TOKEN_HERE";
sendTestNotification(YOUR_EXPO_PUSH_TOKEN);
