import { StyleSheet, View, TextInput, TouchableOpacity, Text, Image, Animated, Easing, ScrollView, Switch, Alert } from "react-native";
import { useRef, useState, useEffect } from 'react';

import { useRouter } from "expo-router"

const BLUE = '#0000B3';
const NAVYBLUE = '#000080';
const WHITE = '#FFFFFF';
const GRAY = '#B5B5B5';

export default function Index() {

    const [savedMessages, setSavedMessages] = useState<any[][]>([])
    const router = useRouter()

    useEffect(() => {
        const getSavedMessages = async () => {

            const res = await fetch("http://localhost:3000/api/user/getSavedMessages", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
            });
            const contentType = res.headers.get('content-type') || '';
            let body: any;
            if (contentType.includes('application/json')) {
                body = await res.json();
            }
            setSavedMessages(body.savedMessages)
        }
        getSavedMessages()
    });

    return (
        <View
            style={{ height: "100%", width: "100%", backgroundColor: WHITE, display: "flex", 
                flexDirection: "column", justifyContent: "space-between" }}
        >
            <Text style={styles.pageTitle}>Viewing Saved Messages</Text>
            <View style={styles.mainContent}>
                <ScrollView
                    style={styles.mainContainer}
                    snapToInterval={200}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    showsVerticalScrollIndicator={false}>
                    {savedMessages.map((message, index) => (
                        <View key={index} style={styles.mainMessageContainer}>
                            <Text style={styles.mainMessage}>
                                {message[0]}
                            </Text>
                            <View style={styles.anonymity}>
                                <Image source={require("../assets/icons/profilePicturePlaceholder.png")}></Image>
                                <Text style={styles.senderUsername}>{message[2] ? "Anonymous" : message[1]}</Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
            <View style={styles.footer}>
                <TouchableOpacity style={styles.goBackButton} onPress={() => router.push("/home")}>
                    <Image source={require('../assets/icons/goBackWhite.png')} />
                    <Text style={styles.goBackButtonText}>Go Back</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    messageInputContainer: {
        display: "flex",
        alignItems: "center",
        height: 670,
        width: 366,
        backgroundColor: BLUE,
        position: "absolute",
        bottom: 0,
        left: "50%",
        zIndex: 100,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    cancelButton: {
        height: 18,
        width: 18,
        backgroundColor: WHITE,
        borderRadius: 18,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "absolute",
        top: 10,
        right: 10
    },
    userSelected: {
        backgroundColor: NAVYBLUE,
        width: 332,
        height: 88,
        borderRadius: 8,
        marginTop: 17,
        padding: 10
    },
    usernameOfSelectedUser: {
        fontFamily: "Garamond-Bold",
        color: WHITE,
        fontSize: 20
    },
    selectedUserPfpUsernamePair: {
        display: "flex",
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
        alignSelf: "flex-start"
    },
    messageInputArea: {
        height: 551,
        width: 332,
        backgroundColor: WHITE,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        position: "absolute",
        bottom: 0
    },
    messageInput: {
        width: "100%",
        height: "90%",
        fontFamily: "Times-New-Roman",
        fontSize: 18,
        color: BLUE,
        padding: 10,
    },
    messageInputControls: {
        display: "flex",
        height: "10%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    entireAnonymityToggle: {
        display: "flex",
        alignItems: "center",
        marginBottom: 20,
        marginLeft: 10,
        alignSelf: "flex-start",
    },
    actualToggleContainer: {
        alignSelf: "flex-start",
        display: "flex",
        flexDirection: "row",
    },
    anonymousLabel: {
        fontFamily: "Times-New-Roman",
        fontSize: 18,
        color: BLUE
    },
    sendButton: {
        width: 78,
        height: 38,
        borderRadius: 10,
        backgroundColor: BLUE,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginRight: 10,
        marginBottom: 10,
        padding: 5
    },
    sendButtonText: {
        fontFamily: "Times-New-Roman",
        fontSize: 18,
        color: WHITE,
        marginRight: 5
    },

    profilePictureOptions: {
        display: "flex",
        justifyContent: "center",
        gap: 20,
        marginTop: "auto",
        marginBottom: "auto"
    },
    profilePicturePreview: {
        width: 171,
        height: 171
    },
    profilePictureButtons: {
        width: 171,
        height: 49,
        borderRadius: 10,
        backgroundColor: WHITE,
        display: "flex",
        flexDirection: "row",
        justifyContent: "center",
        padding: 10,
        gap: 4
    },
    profilePictureButtonsText: {
        fontFamily: "Times-New-Roman",
        fontSize: 20,
        color: BLUE,
        marginTop: 3
    },
    viewPrivacyPolicy: {
        position: "absolute",
        right: 18,
        bottom: 15
    },
    viewPrivacyPolicyText: {
        fontFamily: "Times-New-Roman",
        fontSize: 16,
        color: WHITE,
        textDecorationLine: "underline"
    },
    privacyPolicy: {
        fontFamily: "Times-New-Roman",
        fontSize: 20,
        color: WHITE,
        lineHeight: 24,
        paddingLeft: 10,
        paddingRight: 10,
        paddingBottom: 10,
    },
    privacyPolicyOptions: {
        height: 94, width: "100%", backgroundColor: BLUE, display: "flex", justifyContent: "flex-end", alignItems: "flex-end", padding: 20
    },
    privacyPolicyButton: {
        width: 100, height: 47, backgroundColor: WHITE, borderRadius: 10, display: "flex", flexDirection: "row", alignItems: "center", gap: 5, padding: 3
    },

    streakContainer: {
        marginTop: 60,
        alignItems: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "row",
        alignSelf: "flex-start",
    },
    streakCounter: {
        color: BLUE,
        fontFamily: "Garamond-Bold",
        fontSize: 22,
        marginTop: 3
    },
    header: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
    },
    greetingContainer: {
        alignItems: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "row",
        alignSelf: "flex-end",
    },
    greeting: {
        color: BLUE,
        fontFamily: "Times-New-Roman",
        fontSize: 19,
        marginLeft: 10,
    },
    notification: {
        marginTop: 60,
        alignItems: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "row",
        alignSelf: "flex-end",
    },
    mainContainer: {
        flex: 1,
        maxHeight: 350,
        height: 200,
    },
    mainContainerContent: {
        display: "flex",
        alignItems: "center",
    },
    mainContent: {
        display: "flex",
        alignSelf: "center",
        justifyContent: "center",
        width: "100%",
        flexDirection: "row",
        marginTop: "auto",
        marginBottom: "auto"
    },
    sideMenu: {
        width: 34,
        height: 154,
        backgroundColor: NAVYBLUE,
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
        position: "absolute",
        left: 0,
        top: "50%",
        transform: [{ translateY: -77 }],
        // base shadow values (iOS)
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0,
        shadowRadius: 0,
        // Android elevation (will flip when expanded)
        elevation: 0,
        zIndex: 0,
    },
    sideMenuIcon: {
        position: 'absolute',
        right: 4,
        top: '50%',
        transform: [{ translateY: -17 }],
        width: 34,
        height: 34,
        justifyContent: 'center',
        alignItems: 'center',
    },
    mainMessageContainer: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: 200,
    },
    mainMessage: {
        color: BLUE,
        fontFamily: "Garamond",
        fontSize: 22,
        fontWeight: "bold",
        textAlign: "center",
        width: 250,
    },
    anonymity: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 5,
    },
    senderUsername: {
        color: BLUE,
        fontFamily: "Times-New-Roman",
        fontSize: 16,
    },
    footer: {
        width: "100%",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: 30,
    },
    goBackButton: {
        backgroundColor: BLUE,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: "center",
        height: 47,
        width: 100,
        gap: 3,
        padding: 6,
    },
    goBackButtonText: {
        fontFamily: 'Times-New-Roman',
        fontSize: 16,
        color: WHITE,
    },
    sendingMessagesContainer: {
        display: "flex",
        alignItems: "center",
        height: 670,
        width: 366,
        backgroundColor: BLUE,
        position: "absolute",
        bottom: 0,
        left: "50%",
        zIndex: 100,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    searchContainer: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    searchIcon: {
        resizeMode: "contain",
        position: "absolute",
        zIndex: 100,
        right: 10,
        top: 30,
    },
    usernameSearch: {
        height: 54,
        width: 313,
        borderRadius: 8,
        backgroundColor: NAVYBLUE,
        color: WHITE,
        fontFamily: 'Times-New-Roman',
        fontSize: 18,
        padding: 10,
        marginTop: 20,
    },
    userResult: {
        height: 545,
        width: 313,
        backgroundColor: WHITE,
        borderRadius: 8,
        marginTop: 20
    },
    individualResult: {
        display: "flex",
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
        padding: 15
    },
    resultProfilePicture: {
        width: 42,
        height: 42
    },
    possibleUsername: {
        fontFamily: "Times-New-Roman",
        fontSize: 20,
        color: BLUE
    },
    resultSeparator: {
        height: 1,
        backgroundColor: BLUE,
        width: "90%",
        marginLeft: "auto",
        marginRight: "auto"
    },
    pageTitle: {
        fontFamily: "Garamond-Bold",
        fontSize: 19,
        color: BLUE,
        marginLeft: "auto",
        marginRight: "auto",
        marginTop: 60
    }
});