import { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	Button,
	Platform,
	Alert,
	ScrollView,
} from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";

// Configure notification handler
Notifications.setNotificationHandler({
	handleNotification: async () => ({
		shouldShowAlert: true,
		shouldPlaySound: true,
		shouldSetBadge: true,
	}),
});

export default function App() {
	const [expoPushToken, setExpoPushToken] = useState("");
	const [notification, setNotification] = useState(null);
	const notificationListener = useRef();
	const responseListener = useRef();

	useEffect(() => {
		// Request permissions on mount
		registerForPushNotificationsAsync().then((token) => {
			setExpoPushToken(token);
		});

		// Listen for incoming notifications while app is foregrounded
		notificationListener.current =
			Notifications.addNotificationReceivedListener((notification) => {
				setNotification(notification);
			});

		// Listen for notification responses (user taps on notification)
		responseListener.current =
			Notifications.addNotificationResponseReceivedListener(
				(response) => {
					console.log("Notification tapped:", response);
					Alert.alert(
						"Notification Tapped",
						`You tapped on: ${response.notification.request.content.title}`,
						[{ text: "OK" }]
					);
				}
			);

		// Cleanup listeners
		return () => {
			Notifications.removeNotificationSubscription(
				notificationListener.current
			);
			Notifications.removeNotificationSubscription(
				responseListener.current
			);
		};
	}, []);

	// Request permissions and get push token
	async function registerForPushNotificationsAsync() {
		let token;

		if (Platform.OS === "android") {
			await Notifications.setNotificationChannelAsync("default", {
				name: "default",
				importance: Notifications.AndroidImportance.MAX,
				vibrationPattern: [0, 250, 250, 250],
				lightColor: "#FF231F7C",
			});
		}

		if (Device.isDevice) {
			const { status: existingStatus } =
				await Notifications.getPermissionsAsync();
			let finalStatus = existingStatus;

			if (existingStatus !== "granted") {
				const { status } =
					await Notifications.requestPermissionsAsync();
				finalStatus = status;
			}

			if (finalStatus !== "granted") {
				Alert.alert("Failed to get push token for push notification!");
				return;
			}

			console.log("Reached before getExpoPushToken");

			token = (
				await Notifications.getExpoPushTokenAsync({
					projectId: "75e2f6f6-44e8-4220-9dde-47d8644b9cfa",
				})
			).data;
			console.log("Reached after getExpoPushToken");
			console.log("Expo Push Token:", token);
			console.log("Expo Config?", Constants.expoConfig);
			console.log(
				"Project ID:",
				Constants.expoConfig?.extra?.eas?.projectId
			);
			console.log("Device.isDevice:", Device.isDevice);
		} else {
			Alert.alert("Must use physical device for Push Notifications");
		}

		return token;
	}

	// Send a local notification
	async function schedulePushNotification() {
		await Notifications.scheduleNotificationAsync({
			content: {
				title: "Test Notification!",
				body: "This is a test notification from your app",
				data: { testData: "test123" },
				sound: "default",
			},
			trigger: { seconds: 2 }, // Show after 2 seconds
		});
	}

	// Send a push notification via Expo's servers
	async function sendPushNotification() {
		if (!expoPushToken) {
			Alert.alert("No push token available");
			return;
		}

		const message = {
			to: expoPushToken,
			sound: "default",
			title: "Test Push Notification",
			body: "This is a test push notification sent via Expo!",
			data: { testData: "push123" },
		};

		try {
			const response = await fetch(
				"https://exp.host/--/api/v2/push/send",
				{
					method: "POST",
					headers: {
						Accept: "application/json",
						"Accept-encoding": "gzip, deflate",
						"Content-Type": "application/json",
					},
					body: JSON.stringify(message),
				}
			);

			const result = await response.json();
			console.log("Push sent:", result);
			Alert.alert("Push notification sent!");
		} catch (error) {
			console.error("Error sending push:", error);
			Alert.alert("Failed to send push notification");
		}
	}

	// Get token again
	async function getTokenAgain() {
		const token = await registerForPushNotificationsAsync();
		setExpoPushToken(token);
	}

	return (
		<ScrollView contentContainerStyle={styles.container}>
			<Text style={styles.title}>Push Notification Tester</Text>

			<View style={styles.section}>
				<Text style={styles.sectionTitle}>Push Token</Text>
				<Text style={styles.token}>
					{expoPushToken ? expoPushToken : "Requesting token..."}
				</Text>
				<Button
					title="Refresh Token"
					onPress={getTokenAgain}
					color="#2196F3"
				/>
			</View>

			<View style={styles.section}>
				<Text style={styles.sectionTitle}>Test Notifications</Text>

				<View style={styles.buttonContainer}>
					<Button
						title="Schedule Local Notification"
						onPress={schedulePushNotification}
						color="#4CAF50"
					/>
				</View>

				<View style={styles.buttonContainer}>
					<Button
						title="Send Push via Expo"
						onPress={sendPushNotification}
						color="#FF9800"
					/>
				</View>
			</View>

			{notification && (
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Last Notification</Text>
					<Text style={styles.notificationText}>
						Title: {notification.request.content.title}
					</Text>
					<Text style={styles.notificationText}>
						Body: {notification.request.content.body}
					</Text>
					<Text style={styles.notificationText}>
						Data:{" "}
						{JSON.stringify(notification.request.content.data)}
					</Text>
				</View>
			)}

			<View style={styles.instructions}>
				<Text style={styles.instructionsTitle}>Instructions:</Text>
				<Text>1. Run on physical device (not simulator)</Text>
				<Text>2. Allow notification permissions when prompted</Text>
				<Text>3. Copy the push token for testing</Text>
				<Text>4. Use Expo's tool to send test notifications:</Text>
				<Text style={styles.link}>https://expo.dev/notifications</Text>
			</View>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		backgroundColor: "#f5f5f5",
		padding: 20,
		paddingTop: 60,
	},
	title: {
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 30,
		textAlign: "center",
		color: "#333",
	},
	section: {
		backgroundColor: "white",
		borderRadius: 10,
		padding: 15,
		marginBottom: 20,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 3,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: "600",
		marginBottom: 10,
		color: "#2196F3",
	},
	token: {
		backgroundColor: "#f0f0f0",
		padding: 10,
		borderRadius: 5,
		marginBottom: 10,
		fontSize: 12,
		fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
	},
	buttonContainer: {
		marginBottom: 10,
	},
	notificationText: {
		fontSize: 14,
		marginBottom: 5,
		color: "#666",
	},
	instructions: {
		backgroundColor: "#e3f2fd",
		borderRadius: 10,
		padding: 15,
		marginTop: 10,
	},
	instructionsTitle: {
		fontSize: 16,
		fontWeight: "600",
		marginBottom: 10,
		color: "#1976D2",
	},
	link: {
		color: "#2196F3",
		fontStyle: "italic",
		marginTop: 5,
	},
});
