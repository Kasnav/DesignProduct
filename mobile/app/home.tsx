import { StyleSheet, View, TextInput, TouchableOpacity, Text, Image, Animated, Easing, ScrollView, Switch, Alert, Platform } from "react-native";
import { useRef, useState, useEffect } from 'react';

import { useRouter, useLocalSearchParams } from "expo-router"

import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";

const BLUE = '#0000B3';
const NAVYBLUE = '#000080';
const WHITE = '#FFFFFF';
const GRAY = '#B5B5B5';

export default function Index() {
    const router = useRouter()
    const [expanded, setExpanded] = useState(false);
    const [realName, setRealName] = useState<string | null>(null);
    const [greeting, setGreeting] = useState<string>(() => getGreeting(new Date()))
    const [recievedMessages, setRecievedMessages] = useState<any[][]>([])
    const [usernames, setUsernames] = useState<string[]>([])
    const [usernameQuery, setUsernameQuery] = useState("")
    const [selectedUser, setSelectedUser] = useState("")
    const queryDebounceRef = useRef<any>(null)
    const [showNewMessage, setShowNewMessage] = useState(false);
    const [showNewMessageTwo, setShowNewMessageTwo] = useState(false);
    const [showNewMessageThree, setShowNewMessageThree] = useState(false);
    const [showNewMessageFour, setShowNewMessageFour] = useState(false);
    const [isEnabled, setIsEnabled] = useState(false);
    const [messageBeingSent, setMessageBeingSent] = useState("")
    const [currentVisibleMessage, setCurrentVisibleMessage] = useState<any>(null);
    const toggleSwitch = () => setIsEnabled(previousState => !previousState);
    const widthAnim = useRef(new Animated.Value(34)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const elevationAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(670)).current;
    const slideAnimTwo = useRef(new Animated.Value(670)).current;
    const slideAnimThree = useRef(new Animated.Value(670)).current;
    const slideAnimFour = useRef(new Animated.Value(670)).current;
    const [userStreak, setUserStreak] = useState(0);

    const [image, setImage] = useState<string | null>(null);
    const [recievedMessagesProfilePictures, setRecievedMessagesProfilePictures] = useState();
    const [selectedUserProfilePicture, setSelectedUserProfilePicture] = useState("")
    const [sentMessages, setSentMessages] = useState(Array)
    const [notificationPending, setNotificationPending] = useState(false)
    const [notificationButtonClicked, setNotificationButtonClicked] = useState(false)
    const [reports, setReports] = useState(Array)
    const [messageLikedPopup, setMessageLikedPopup] = useState(false)
    const [messageLikedOrReported, setMessageLikedOrReported] = useState<any>()
    const [isMessageBeingSent, setIsMessageBeingSent] = useState(false)
    const { firstLogin } = useLocalSearchParams<{ firstLogin?: string }>();

    const [whatStage, setWhatStage] = useState(0);
    const whatMessage = ["Messages sent by others", "Like, save, or report messages", "View which messages were liked/disliked and who reported you", "Send a new message"]
    const whatPosition = [[{ width: 183 as const, height: 111 }, { position: 'absolute' as const, top: 520, left: 60 }, { position: 'absolute' as const, top: 440, left: 250 }], [{ width: 183, height: 111 }, { position: 'absolute' as const, top: 520, left: 60 }, { position: 'absolute' as const, top: 520, left: 10 }], [{ width: 246, height: 130 }, { position: "absolute" as const, top: 150, left: 75 }, { position: "absolute" as const, top: 100, left: 323 }], [{ width: 183, height: 111 }, { position: "absolute" as const, bottom: 125, left: 75 }, { position: "absolute" as const, bottom: 80, left: 40 }]]
    const arrows = [require("../assets/images/ArrowOne.png"), require("../assets/images/ArrowTwo.png"), require("../assets/images/ArrowThree.png"), require("../assets/images/ArrowFour.png")]

    const moderateMessage = async (message: any) => {
        const res = await fetch("http://localhost:3000/api/user/moderateMessage", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const contentType = res.headers.get('content-type') || '';
        let body: any;
        console.log(body)
        if (contentType.includes('application/json')) {
            body = await res.json();
            if (body.aiResponse.trim() === "true") {
                sendMessage();
            }
            else {
                Alert.alert("Message Blocked", "Your message was flagged as inappropriate and was not sent.");
            }
        }
    }

    const pickImage = async () => {
        try {
            if (Platform.OS !== "web") {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

                if (status !== "granted") {
                    Alert.alert("Permission Denied", "We need camera roll permissions to upload an image");
                    return;
                }
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.5,
                base64: true,
            });

            if (!result.canceled) {
                setImage(result.assets[0].uri);

                if (result.assets[0].base64) {
                    const base64 = result.assets[0].base64;
                    const uri = result.assets[0].uri;
                    const uriParts = uri.split(".");
                    const fileType = uriParts[uriParts.length - 1];
                    const imageType = fileType ? `image/${fileType.toLowerCase()}` : "image/jpeg";
                    const imageDataUrl = `data:${imageType};base64,${base64}`;
                    await fetch("http://localhost:3000/api/user/uploadImage", {
                        method: "POST",
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: imageDataUrl })
                    });
                } else {
                    const base64 = await FileSystem.readAsStringAsync(result.assets[0].uri, {
                        encoding: 'base64' as any,
                    });
                    await fetch("http://localhost:3000/api/user/uploadImage", {
                        method: "POST",
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: base64 })
                    });
                }
            }
        } catch (error) {
            console.error("Error picking image:", error);
            Alert.alert("Error", "There was a problem selecting your image");
        }
    };

    function getGreeting(d: Date) {
        const h = d.getHours();
        if (h < 5) return 'Good night';
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    }

    useEffect(() => {
        const fetchUserStreak = async () => {
            try {
                const res = await fetch('http://localhost:3000/api/user/getUserStreak', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                    setUserStreak(body.streak);
                }
            }
            catch {
                Alert.alert("Error fetching user streak");
            }
        }
        fetchUserStreak()
    }, []);

    useEffect(() => {
        const getProfilePicture = async () => {
            try {
                const res = await fetch('http://localhost:3000/api/user/getProfilePicture', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ currentUser: true, username: null })
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                }
                const profilePictureUrl = body && body.profilePicture;
                if (profilePictureUrl) {
                    setImage(profilePictureUrl);
                }
            } catch (err) {
                console.error('failed to fetch profile picture', err);
            }
        }
        getProfilePicture();
    }, []);

    useEffect(() => {
        const update = () => setGreeting(getGreeting(new Date()));
        const id = setInterval(update, 60 * 1000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await fetch('http://localhost:3000/api/user/getRealname', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                }
                const name = body && (body.realName);
                if (mounted && name) setRealName(name);
            } catch (err) {
                console.error('failed to fetch real name', err);
            }
        })();
        return () => { mounted = false; };
    }, []);

    const toggle = () => {
        const toValue = expanded ? 34 : 141;
        const rotateTo = expanded ? 0 : 1;
        Animated.timing(widthAnim, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: false,
        }).start();
        Animated.timing(rotateAnim, {
            toValue: rotateTo,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
        Animated.timing(elevationAnim, {
            toValue: expanded ? 0 : 6,
            duration: 300,
            useNativeDriver: false,
        }).start();
        setExpanded(!expanded);
    };

    const toggleNewMessage = () => {
        const toValue = showNewMessage ? 670 : 0;
        Animated.timing(slideAnim, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
        setShowNewMessage(!showNewMessage);

        if (!showNewMessage) {
            getAllUsers(usernameQuery).then((names) => {
                if (Array.isArray(names)) setUsernames(names);
            }).catch(() => { });
        }
    };

    const getAllUsers = async (search?: string) => {
        const res = await fetch("http://localhost:3000/api/user/getUsers", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ search: search ?? '' })
        });
        const contentType = res.headers.get('content-type') || '';
        let body: any;
        if (contentType.includes('application/json')) {
            body = await res.json();
        }
        const mappedUsernames = (body?.users ?? []).map((e: any) => e.username);
        return mappedUsernames as string[];
    };

    const toggleMessageInputContainer = () => {
        const toValue = showNewMessageTwo ? 670 : 0;
        Animated.timing(slideAnimTwo, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
        setShowNewMessageTwo(!showNewMessageTwo)
    }

    const toggleProfilePicture = () => {
        const toValue = showNewMessageThree ? 670 : 0;
        Animated.timing(slideAnimThree, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
        setShowNewMessageThree(!showNewMessageThree)
    }

    const togglePrivacyPolicy = () => {
        const toValue = showNewMessageFour ? 670 : 0;
        Animated.timing(slideAnimFour, {
            toValue,
            duration: 300,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
        }).start();
        setShowNewMessageFour(!showNewMessageFour)
    }

    const sendMessage = async () => {
        const res = await fetch("http://localhost:3000/api/user/sendMessage", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: messageBeingSent, username: selectedUser, anonymous: isEnabled, date: new Date().toISOString().split('T')[0] })
        });
        const contentType = res.headers.get('content-type') || '';
        let body: any;
        if (contentType.includes('application/json')) {
            body = await res.json();
        }
        if (body.ok) {
            setUserStreak(body.streak);
        }
        Alert.alert("Message Sent")

    }

    const saveMessage = async () => {
        if (!currentVisibleMessage) {
            Alert.alert("No message selected", "Please scroll to a message to save it.");
            return;
        }

        try {
            const res = await fetch("http://localhost:3000/api/user/saveMessage", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    message: currentVisibleMessage
                })
            });

            if (res.status == 200) {
                Alert.alert("Message Saved", "The message has been saved successfully!");
            } else {
                Alert.alert("Error", "Failed to save the message.");
            }
        } catch (error) {
            console.error('Save message error:', error);
            Alert.alert("Error", "Failed to save the message.");
        }
    }

    const likeOrDislikeMessage = async (likeOrDislike: boolean) => {
        if (!currentVisibleMessage) {
            Alert.alert("No message selected", "Please scroll to a message to like or dislike it.");
            return;
        }
        try {
            const res = await fetch("http://localhost:3000/api/user/likeOrDislikeMessage", {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ likeOrDislike, message: currentVisibleMessage })
            })
            if (res.status == 200) {
                Alert.alert(`Message ${likeOrDislike ? "liked" : "disliked"}`, `The message has been 
                ${likeOrDislike ? "liked" : "disliked"} successfully!`);
            } else {
                Alert.alert("Error", `Failed to ${likeOrDislike ? "like" : "dislike"} the message.`);
            }
        }
        catch (error) {
            Alert.alert("Error", "Failed to like/dislike the message.");
        }
    }

    useEffect(() => {
        if (!showNewMessage) return;
        if (queryDebounceRef.current) clearTimeout(queryDebounceRef.current);
        queryDebounceRef.current = setTimeout(() => {
            getAllUsers(usernameQuery).then((names) => {
                if (Array.isArray(names)) setUsernames(names);
            }).catch(() => { });
        }, 300);
        return () => {
            if (queryDebounceRef.current) clearTimeout(queryDebounceRef.current);
        };
    }, [usernameQuery, showNewMessage]);

    useEffect(() => {
        let mounted = true;
        let oldRecievedMessages: any;

        const poll = async () => {
            try {
                const res = await fetch("http://localhost:3000/api/user/getRecievedMessages", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                }
                if (!mounted) return;
                const newSerialized = JSON.stringify(body?.recievedMessages ?? body ?? '');
                if (newSerialized !== oldRecievedMessages) {
                    const messagesArray: any[][] = (body?.recievedMessages ?? []).map((r: any) => {
                        if (Array.isArray(r)) return r;
                        return [String(r)];
                    });
                    const usernamesToFetch: string[] = [];
                    messagesArray.forEach((msg) => {
                        if (!msg[2]) {
                            usernamesToFetch.push(String(msg[1]));
                        }
                    });
                    if (usernamesToFetch.length > 0) {
                        const res = await fetch("http://localhost:3000/api/user/getProfilePicture", {
                            method: "POST",
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ currentUser: false, username: usernamesToFetch })
                        });
                        const contentType = res.headers.get('content-type') || '';
                        let body: any;
                        if (contentType.includes('application/json')) {
                            body = await res.json();
                        }
                        setRecievedMessagesProfilePictures(body.profilePicture);
                    }

                    setRecievedMessages(messagesArray);
                    if (messagesArray.length > 0) {
                        setCurrentVisibleMessage(messagesArray[0]);
                    }
                    oldRecievedMessages = JSON.stringify(messagesArray);
                }

            } catch (err) {
                console.error('poll error', err);
            } finally {
                if (mounted) {
                    setTimeout(poll, 3000);
                }
            }
        };
        poll();
        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        let mounted = true;
        let oldRecievedMessages: any;

        const poll = async () => {
            try {
                const res = await fetch("http://localhost:3000/api/user/getSentMessages", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                }
                if (!mounted) return;
                // serialize the relevant part for a stable comparison
                const newSerialized = JSON.stringify(body?.sentMessages ?? body ?? '');
                if (newSerialized !== oldRecievedMessages) {
                    const messagesArray: any[][] = (body?.sentMessages ?? []).map((r: any) => {
                        if (Array.isArray(r)) return r;
                        return [String(r)];
                    });
                    setSentMessages(messagesArray);
                    oldRecievedMessages = JSON.stringify(messagesArray);
                    if(sentMessages.length !== 0){setNotificationPending(true);}
                }
                
            } catch (err) {
                console.error('poll error', err);
            } finally {
                // schedule next poll only after this iteration finished
                if (mounted) {
                    setTimeout(poll, 3000);
                }
            }
        };
        
        // start polling
        poll();
        
        return () => {
            mounted = false;
        };
    }, []);
    
    useEffect(() => {
        let mounted = true;
        let oldRecievedMessages: any;
        
        const poll = async () => {
            try {
                const res = await fetch("http://localhost:3000/api/user/getReports", {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                const contentType = res.headers.get('content-type') || '';
                let body: any;
                if (contentType.includes('application/json')) {
                    body = await res.json();
                }
                if (!mounted) return;
                // serialize the relevant part for a stable comparison
                const newSerialized = JSON.stringify(body?.reports ?? body ?? '');
                if (newSerialized !== oldRecievedMessages) {
                    const messagesArray: any[][] = (body?.reports ?? []).map((r: any) => {
                        if (Array.isArray(r)) return r;
                        return [String(r)];
                    });
                    setReports(messagesArray);
                    oldRecievedMessages = JSON.stringify(messagesArray);
                    setNotificationPending(true);
                }
                
            } catch (err) {
                console.error('poll error', err);
            } finally {
                // schedule next poll only after this iteration finished
                if (mounted) {
                    setTimeout(poll, 3000);
                }
            }
        };

        // start polling
        poll();

        return () => {
            mounted = false;
        };
    }, []);

    const reportUser = async () => {
        const res = await fetch("http://localhost:3000/api/user/reportUser", {
            method: "POST",
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ message: currentVisibleMessage })
        });
        const contentType = res.headers.get('content-type') || '';
        let body: any;
        if (contentType.includes('application/json')) {
            body = await res.json();
        }
        if (body.ok) {
            Alert.alert("Message reported")
        }
        else {
            Alert.alert("Message could not be reported")
        }
    };

    const generateCalledAtRef = useRef<number | null>(null);
    const prevRecievedLengthRef = useRef<number>(recievedMessages.length);

    useEffect(() => {
        const twelveHours = 12 * 60 * 60 * 1000;
        const prevLen = prevRecievedLengthRef.current;
        const currLen = recievedMessages.length;

        if (prevLen > 0 && currLen === 0) {
            const now = Date.now();
            if (!generateCalledAtRef.current || now - generateCalledAtRef.current > twelveHours) {
                generateCalledAtRef.current = now;
                fetch("http://localhost:3000/api/user/generateMessage", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: 'include',
                }).catch((e) => console.error('generateMessage error', e));
            }
        }

        prevRecievedLengthRef.current = currLen;
    }, [recievedMessages]);

    return (
        <View
            style={{ height: "100%", width: "100%", backgroundColor: WHITE, display: "flex", flexDirection: "column", justifyContent: "space-between" }}
        >
            {firstLogin === 'true' && whatStage < 4 ? (
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', 
                backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 2000 }}>
                    <View style={[styles.firstTimeLoginGuidingTextBoxContainer, whatPosition[whatStage][1]]}>
                        <View style={[styles.firstTimeLoginGuidingTextBox, whatPosition[whatStage][0]]}>
                            <Text style={{ fontFamily: "Garamond-Bold", fontSize: 22, color: BLUE, textAlign: "center" }}>{whatMessage[whatStage]}</Text>
                            <View style={{ display: "flex", flexDirection: "row", justifyContent: "center", alignContent: "center", gap: 10 }}>
                                <View style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <TouchableOpacity style={{ display: "flex", alignItems: "center", justifyContent: "center" }} 
                                    onPress={() => setWhatStage(whatStage - 1)}>
                                        <Text style={{ fontFamily: "Times-New-Roman", fontSize: 16, color: BLUE }}>Prev.</Text>
                                        <Image source={require("../assets/icons/prevArrow.png")}></Image>
                                    </TouchableOpacity>
                                </View>
                                <Text style={{ fontFamily: "Times-New-Roman", fontSize: 16, alignSelf: "center", color: BLUE }}>{`${whatStage + 1}/4`}</Text>
                                <View style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                                    <TouchableOpacity style={{ display: "flex", alignItems: "center", justifyContent: "center" }} 
                                    onPress={() => setWhatStage(whatStage + 1)}>
                                        <Text style={{ fontFamily: "Times-New-Roman", fontSize: 16, color: BLUE }}>Next</Text>
                                        <Image source={require("../assets/icons/nextArrow.png")}></Image>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                        <TouchableOpacity style={styles.firstTimeLoginGuidingTextBoxButton} onPress={() => setWhatStage(5)}>
                            <Text style={styles.firstTimeLoginGuidingTextBoxButtonText}>Skip</Text>
                            <Image source={require("../assets/icons/cancel.png")}></Image>
                        </TouchableOpacity>
                    </View>
                    <Image source={arrows[whatStage]} style={whatPosition[whatStage][2]}></Image>
                </View>
            ) : undefined}
            {messageLikedPopup ? (
                // full-screen overlay to center the popup
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
                justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 2000 }}>
                    <View style={styles.messageLikedOrReportedPopupContainer}>
                        <Text style={{ fontSize: 20, color: BLUE, textAlign: "center" }}>
                            <Text style={{ fontFamily: "Times-New-Roman" }}>Message </Text>
                            <Text style={{ fontFamily: "Garamond-Bold" }}>{`"${messageLikedOrReported?.[0] ?? ''}" `}</Text>
                            <Text style={{ fontFamily: "Times-New-Roman" }}>sent to </Text>
                            <Text style={{ fontFamily: "Garamond-Bold" }}>{`${messageLikedOrReported?.[1] ?? ''} `}</Text>
                            <Text style={{ fontFamily: "Times-New-Roman" }}>
                                was {messageLikedOrReported?.[2] ? `${messageLikedOrReported[2]}d` : 'reported'}
                            </Text>
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.closeMessageLikedOrReportedPopup} onPress={() => 
                        setMessageLikedPopup(!messageLikedPopup)}>
                        <Image source={require("../assets/icons/check.png")}></Image>
                        <Text style={{ color: WHITE, textAlign: 'center', fontFamily: "Times-New-Roman", 
                            fontSize: 16 }}>Continue</Text>
                    </TouchableOpacity>
                </View>
            ) : null}
            {isMessageBeingSent ? (
                // full-screen overlay to center the popup
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', 
                alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.3)', zIndex: 2000 }}>
                    <View style={styles.doubleCheckNotification}>
                        <Text style={{ fontSize: 19, fontFamily: "Garamond-Bold", color: WHITE, textAlign: "center" }}>
                            Please do ensure that the message being sent is specific to the receiver
                        </Text>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 20, width: '100%' }}>
                            <TouchableOpacity style={styles.doubleCheckMessageButtons} onPress={() => setIsMessageBeingSent(false)}>
                                <Text style={{ color: BLUE, textAlign: 'center', fontFamily: "Times-New-Roman", fontSize: 18 }}>Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.doubleCheckMessageButtons} onPress={() => moderateMessage(messageBeingSent)
                                .then(() => setIsMessageBeingSent(false))}>
                                <Text style={{ color: BLUE, textAlign: 'center', fontFamily: "Times-New-Roman", fontSize: 18 }}>Send</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            ) : null}
            <TouchableOpacity
                style={{ height: "100%", width: "100%", position: "absolute", 
                        top: 0, left: 0 }}
                onPress={showNewMessage ? toggleNewMessage : undefined}
                activeOpacity={1}
            >
            </TouchableOpacity>
            <View style={styles.header}>
                <View style={styles.streakContainer}>
                    <Image source={require("../assets/icons/streak.png")}></Image>
                    <Text style={styles.streakCounter}>{userStreak}</Text>
                </View>
                <View style={styles.greetingContainer}>
                    <TouchableOpacity onPress={() => toggleProfilePicture()}>
                        <Image source={image ? { uri: image } : require("../assets/icons/profilePicturePlaceholder.png")} style={styles.smallProfilePicturePreview}></Image>
                    </TouchableOpacity>
                    <Text style={styles.greeting}>{greeting}, {realName ?? ''}!</Text>
                </View>
                <TouchableOpacity style={notificationButtonClicked ? styles.notificationSelected : styles.notification} 
                onPress={() => {setNotificationButtonClicked(!notificationButtonClicked); setNotificationPending(false)}}>
                    <Image source={notificationButtonClicked ? require("../assets/icons/notificationClicked.png") 
                        : notificationPending? require("../assets/icons/notificationPending.png") 
                        : require("../assets/icons/notificationNotPending.png")}></Image>
                </TouchableOpacity>
                {notificationButtonClicked ? <View style={styles.notificationsContainer}>
                    <ScrollView>
                        {sentMessages.map((message: any, index) => (
                            <View key={index} style={styles.notificationMessageContainer}>
                                <TouchableOpacity onPress={() => { setMessageLikedPopup(!messageLikedPopup); setMessageLikedOrReported(message); }}>
                                    <Text style={styles.notificationMessage}>
                                        {`Message ${message[2]}d!`}
                                    </Text>
                                </TouchableOpacity>
                            </View>))
                        }
                        {reports.map((report, index) => (
                            <View key={index} style={styles.notificationMessageContainer}>
                                <Text style={styles.notificationMessage} onPress={() => { setMessageLikedPopup(!messageLikedPopup); setMessageLikedOrReported(report) }}>
                                    {`You were reported!`}
                                </Text>
                            </View>))
                        }
                    </ScrollView>
                </View> : undefined
                }
            </View>
            <View style={styles.mainContent}>
                <Animated.View style={[
                    styles.sideMenuShadow,
                    {
                        width: widthAnim,
                        shadowOpacity: widthAnim.interpolate({ inputRange: [34, 141], outputRange: [0, 0.6] }),
                        shadowRadius: widthAnim.interpolate({ inputRange: [34, 141], outputRange: [0, 12] }),
                        zIndex: expanded ? 100 : 50,
                        elevation: elevationAnim,
                    }
                ]}>
                    <Animated.View style={[styles.sideMenuInner, { overflow: 'hidden' }]}>
                        <TouchableOpacity style={styles.sideMenuIcon} onPress={toggle} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Animated.Image source={require("../assets/icons/rightArrow.png")}
                                style={{ transform: [{ rotate: rotateAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}
                            />
                        </TouchableOpacity>

                        <Animated.View
                            style={[
                                styles.menuItems,
                                {
                                    opacity: widthAnim.interpolate({ inputRange: [34, 80, 141], outputRange: [0, 0.5, 1] }),
                                    transform: [{ translateX: widthAnim.interpolate({ inputRange: [34, 141], outputRange: [-20, 0] }) }],
                                },
                            ]}
                            pointerEvents={expanded ? 'auto' : 'none'}
                        >
                            <TouchableOpacity style={styles.menuItem} onPress={() => reportUser()}>
                                <Image source={require('../assets/icons/report.png')} style={styles.menuIcon} />
                                <Text style={styles.menuText}>Report</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuItem} onPress={() => likeOrDislikeMessage(true)}>
                                <Image source={require('../assets/icons/like.png')} style={styles.menuIcon} />
                                <Text style={styles.menuText}>Like</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuItem} onPress={() => likeOrDislikeMessage(false)}>
                                <Image source={require('../assets/icons/dislike.png')} style={styles.menuIcon} />
                                <Text style={styles.menuText}>Unlike</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.menuItem} onPress={saveMessage}>
                                <Image source={require('../assets/icons/save.png')} style={styles.menuIcon} />
                                <Text style={styles.menuText}>Save</Text>
                            </TouchableOpacity>
                        </Animated.View>
                    </Animated.View>
                </Animated.View>
                <ScrollView
                    style={styles.mainContainer}
                    snapToInterval={200}
                    snapToAlignment="start"
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    showsVerticalScrollIndicator={false}
                    onMomentumScrollEnd={(event) => {
                        const scrollY = event.nativeEvent.contentOffset.y;
                        const messageIndex = Math.round(scrollY / 200);
                        if (messageIndex >= 0 && messageIndex < recievedMessages.length) {
                            setCurrentVisibleMessage(recievedMessages[messageIndex]);
                        }
                    }}
                    onScrollBeginDrag={(event) => {
                        const scrollY = event.nativeEvent.contentOffset.y;
                        const messageIndex = Math.round(scrollY / 200);
                        if (messageIndex >= 0 && messageIndex < recievedMessages.length) {
                            setCurrentVisibleMessage(recievedMessages[messageIndex]);
                        }
                    }}>
                    {recievedMessages.map((message, index) => (
                        <View key={index} style={styles.mainMessageContainer}>
                            <Text style={styles.mainMessage}>
                                {message[0]}
                            </Text>
                            <View style={styles.anonymity}>
                                {/* @ts-ignore */}
                                <Image source={message[2] ? require("../assets/icons/profilePicturePlaceholder.png") : 
                                    { uri: recievedMessagesProfilePictures? recievedMessagesProfilePictures[message[1]] : undefined }} 
                                    style={{ width: 20, height: 20, borderRadius: 20 }}></Image>
                                <Text style={styles.senderUsername}>{message[2] ? "Anonymous" : message[1]}</Text>
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>
            <TouchableOpacity onPress={() => { }} activeOpacity={1} style={{ zIndex: 100 }}>
                <Animated.View
                    style={[
                        styles.sendingMessagesContainer,
                        {
                            transform: [{ translateY: slideAnim }, { translateX: -183 }]
                        },
                    ]}
                >
                    <View>
                        <Image source={require("../assets/icons/search.png")} style={styles.searchIcon} />
                        <TextInput
                            style={styles.usernameSearch}
                            placeholder="Enter username"
                            placeholderTextColor={GRAY}
                            value={usernameQuery}
                            onChangeText={setUsernameQuery}
                        />
                    </View>
                    <ScrollView style={styles.userResult}>
                        {usernames.map((username, idx) => (
                            <View key={idx}>
                                <TouchableOpacity
                                    style={styles.individualResult}
                                    // @ts-ignore
                                    onPress={() => { setSelectedUser(username); setSelectedUserProfilePicture(recievedMessagesProfilePictures?
                                        recievedMessagesProfilePictures[username] : undefined); 
                                        toggleMessageInputContainer() }}
                                >
                                    {/* @ts-ignore */}
                                    <Image source={recievedMessagesProfilePictures ? { uri: recievedMessagesProfilePictures[username] } : 
                                    require("../assets/icons/profilePicturePlaceholder.png")} style={styles.resultProfilePicture} />
                                    <Text style={styles.possibleUsername}>{username}</Text>
                                </TouchableOpacity>
                                {idx < usernames.length - 1 ? <View style={styles.resultSeparator} /> : null}
                            </View>
                        ))}
                    </ScrollView>
                </Animated.View>
                <Animated.View style={[styles.messageInputContainer, {
                    transform: [{ translateY: slideAnimTwo }, { translateX: -183 }]
                }]}>
                    <View style={styles.userSelected}>
                        <Text style={{ fontFamily: "Times-New-Roman", fontSize: 18, color: WHITE, marginBottom: 10 }}>User Selected:</Text>
                        <View style={styles.selectedUserPfpUsernamePair}>
                            <Image source={selectedUserProfilePicture? { uri: selectedUserProfilePicture } 
                            : require("../assets/icons/profilePicturePlaceholder.png")}
                             style={styles.userSelectedToSendMessageToPfp}></Image>
                            <Text style={styles.usernameOfSelectedUser}>{selectedUser}</Text>
                        </View>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => toggleMessageInputContainer()}><Image source={
                        require("../assets/icons/cross.png")}></Image></TouchableOpacity>
                    </View>
                    <View style={styles.messageInputArea}>
                        <TextInput style={styles.messageInput} placeholder="Write something amazing..." 
                        placeholderTextColor={GRAY} 
                        onChangeText={setMessageBeingSent} 
                        multiline>{messageBeingSent}
                        </TextInput>
                        <View style={styles.messageInputControls}>
                            <View style={styles.entireAnonymityToggle}>
                                <View style={styles.actualToggleContainer}>
                                    <Image source={require("../assets/icons/notAnonymous.png")}></Image>
                                    <Switch trackColor={{ false: BLUE, true: BLUE }}
                                        thumbColor={isEnabled ? WHITE : GRAY}
                                        ios_backgroundColor={BLUE}
                                        value={isEnabled}
                                        onChange={toggleSwitch} />
                                    <Image source={require("../assets/icons/anonymous.png")}></Image>
                                </View>
                                <Text style={styles.anonymousLabel}>Anonymous</Text>
                            </View>
                            <TouchableOpacity style={styles.sendButton}>
                                <Image source={require("../assets/icons/send.png")}></Image>
                                <Text style={styles.sendButtonText} onPress={() => setIsMessageBeingSent(true)}>Send</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Animated.View>
                <Animated.View style={[styles.messageInputContainer, {
                    transform: [{ translateY: slideAnimThree }, { translateX: -183 }]
                }]}>
                    <View style={styles.profilePictureOptions}>
                        <Image
                            source={image ? { uri: image } : require("../assets/icons/profilePicturePlaceholder.png")}
                            style={styles.profilePicturePreview}
                        />
                        <TouchableOpacity style={styles.profilePictureButtons} onPress={() => pickImage()}>
                            <Image source={require("../assets/icons/edit.png")} style={{ marginTop: 3 }}></Image>
                            <Text style={styles.profilePictureButtonsText}>Edit Profile Pic.</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.profilePictureButtons} onPress={() => router.push("/savedMessages")}>
                            <Image source={require("../assets/icons/saved.png")} style={{ marginTop: 3 }}></Image>
                            <Text style={styles.profilePictureButtonsText}>Saved Messages</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.viewPrivacyPolicy} onPress={() => togglePrivacyPolicy()}>
                        <Text style={styles.viewPrivacyPolicyText}>View Privacy Policy</Text>
                    </TouchableOpacity>
                </Animated.View>
                <Animated.View style={[styles.messageInputContainer, {
                    transform: [{ translateY: slideAnimFour }, { translateX: -183 }]
                }]}>
                    <ScrollView showsVerticalScrollIndicator={true}>
                        <TouchableOpacity activeOpacity={1} style={{ display: "flex", alignItems: "center", gap: 10, padding: 10 }}>
                            <Text style={{ fontFamily: "Garamond-Bold", fontSize: 20, color: WHITE }}>Privacy Policy</Text>
                            <Text style={styles.privacyPolicy}>
                                We respect your privacy and are committed to protecting your personal information. This Privacy Policy explains what data we collect, how it is used, and the safeguards in place to ensure it is only used to improve your experience on our app.

                                {"\n"}1. Information We Collect

                                {"\n"}When you use our app, we may collect the following types of information:

                                {"\n \t"}a. Account Information

                                {"\n \t \t"}● Username (1–15 characters)

                                {"\n \t \t"}● Password (minimum 15 characters, securely hashed before storage)

                                {"\n \t \t"}● Email address

                                {"\n \t \t"}● Unique 8-bit verification number (generated at sign-up)

                                {"\n \t \t"}● Verification status (boolean field)

                                {"\n \t"}b. Authentication Data

                                {"\n \t \t"}● Login attempts (successful/unsuccessful)

                                {"\n \t \t"}● JWT tokens (stored securely in cookies and signed with a secret)

                                {"\n \t"}c. Onboarding Responses

                                {"\n \t \t"}● Answers to two onboarding questions to personalize content and GPT-4o generated messages

                                {"\n \t"}d. Messaging Data

                                {"\n \t \t"}● Sent messages (content, recipient username, like/dislike status)

                                {"\n \t \t"}● Received messages (content, sender username)

                                {"\n \t \t"}● Saved messages (content stored upon user’s choice)

                                {"\n \t \t"}● Reports on messages (content and report reason)

                                {"\n \t"}e. Profile Data

                                {"\n \t \t"}● Profile picture (stored securely on Google Cloud; only the URL is saved in our database)

                                {"\n \t"}f. System Data

                                {"\n \t \t"}● Report count (number of times a user has been reported)

                                {"\n \t \t"}● Streak counter (daily streak activity)

                                {"\n \t \t"}● Login/session activity (through cookies and JWTs)

                                {"\n \n"}2. How We Use Your Information

                                {"\n"}We use the collected information strictly for the following purposes:

                                {"\n \t \t"}●Account Management: To create, verify, and maintain your account.

                                {"\n \t \t"}● Authentication: To securely log you in using bcrypt and JWT.

                                {"\n \t \t"}● Personalization: To tailor GPT-4o generated messages based on your onboarding answers.

                                {"\n \t \t"}● Messaging Services: To allow you to send, receive, like, dislike, save, and report messages.

                                {"\n \t \t"}● Content Safety: To filter offensive messages using GPT-4o API.

                                {"\n \t \t"}● Reports and Moderation: To enforce community guidelines by incrementing report counts, deleting messages, and removing users after repeated reports.

                                {"\n \t \t"}● User Experience Improvements: To display time-wise greetings, streak counters, profile pictures, and personalized interactions.

                                {"\n \t \t"}● Saved Content: To allow you to save messages for later retrieval.

                                {"\n \t \t"}● Service Reliability: To update dashboards through background checks for received/sent messages.

                                {"\n \n"}3. Data Retention

                                {"\n \t"}a. Messages:

                                {"\n \t \t"}● Normal messages are automatically deleted after 24 hours unless you explicitly save them.

                                {"\n \t \t"}● Saved messages remain until you manually delete them.

                                {"\n \t \t"}● Reports: Report data is retained until account deletion for moderation purposes.

                                {"\n \t \t"}● Account Data: Retained as long as your account is active. If deleted, all associated data is permanently removed.

                                {"\n \n"}4. Data Storage and Security

                                {"\n \t \t"}● Passwords are stored only after being hashed (never in plain text).

                                {"\n \t \t"}● JWT tokens are signed and stored securely in cookies.

                                {"\n \t \t"}● Profile pictures are stored securely on Google Cloud; only retrieval URLs are stored in our database.

                                {"\n \t \t"}● MongoDB is used for storing all user data, messages, and onboarding responses.

                                {"\n \t \t"}● Access to sensitive data is restricted to secure system operations only.

                                {"\n \n"}5. Use of Third-Party Services

                                {"\n \t \t"}● GPT-4o API: Used for generating personalized messages and filtering offensive content.

                                {"\n \t \t"}● Google Cloud: Used for storing profile pictures.

                                {"\n \t \t"}● Nodemailer: Used for sending verification emails.

                                {"\n \t \t"}● We do not sell, share, or trade your information with any third parties. Data is only used internally to enhance your experience.

                                {"\n \n"} 7. Children’s Privacy

                                {"\n \t \t"}● This app is not intended for users under the age of 13. We do not knowingly collect information from children.

                                {"\n \n"}8. Updates to This Policy

                                {"\n \t \t"}● We may update this Privacy Policy from time to time. Any changes will be communicated through the app before taking effect.
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                    <View style={styles.privacyPolicyOptions}>
                        <TouchableOpacity style={styles.privacyPolicyButton} onPress={() => togglePrivacyPolicy()}>
                            <Image source={require("../assets/icons/goBack.png")}></Image>
                            <Text style={{ fontFamily: "Times-New-Roman", color: BLUE, fontSize: 16 }}>Go Back</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
                <View style={styles.footer}>
                    <TouchableOpacity style={styles.newMessageButton} onPress={toggleNewMessage}>
                        <Image source={require('../assets/icons/newMessage.png')} />
                        <Text style={styles.newMessageButtonText}>New Message</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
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
        height: 171,
        borderRadius: 171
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
    smallProfilePicturePreview: {
        width: 25,
        height: 25,
        borderRadius: 25
    },
    greetingContainer: {
        alignItems: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "row",
        alignSelf: "flex-end",
        marginBottom: 8,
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
        padding: 5
    },
    notificationSelected: {
        marginTop: 60,
        alignItems: "center",
        justifyContent: "center",
        display: "flex",
        flexDirection: "row",
        alignSelf: "flex-end",
        backgroundColor: BLUE,
        borderTopEndRadius: 10,
        borderTopLeftRadius: 10,
        padding: 5
    },
    notificationsContainer: {
        width: 154,
        height: 143,
        backgroundColor: BLUE,
        borderRadius: 8,
        borderTopRightRadius: 0,
        position: "absolute",
        top: 98,
        right: 17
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
        justifyContent: "flex-start",
        paddingLeft: 30,
    },
    newMessageButton: {
        backgroundColor: BLUE,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: "center",
        height: 45,
        width: 140,
        marginBottom: 30,
        gap: 3,
        padding: 6,
    },
    newMessageButtonText: {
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
        height: 42,
        borderRadius: 42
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
    userSelectedToSendMessageToPfp: {
        width: 42,
        height: 42,
        borderRadius: 42
    },

    // side menu item styles
    menuItems: {
        position: 'absolute',
        top: 12,
        left: 12,
        width: 110,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    menuIcon: {
        marginRight: 8,
        tintColor: WHITE,
        resizeMode: 'contain',
    },
    menuText: {
        color: WHITE,
        fontFamily: 'Times-New-Roman',
        fontSize: 18,
    },
    sideMenuShadow: {
        position: 'absolute',
        left: 0,
        top: '50%',
        transform: [{ translateY: -77 }],
        // base shadow values for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0,
        shadowRadius: 0,
        zIndex: 0,
    },
    sideMenuInner: {
        height: 154,
        backgroundColor: NAVYBLUE,
        borderTopRightRadius: 8,
        borderBottomRightRadius: 8,
    },
    notificationMessageContainer: {
        padding: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#e6e6e6',
    },
    notificationMessage: {
        color: WHITE,
        fontFamily: 'Times-New-Roman',
        fontSize: 16,
    },
    notificationAnonymity: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 4,
    },
    notificationSenderUsername: {
        color: WHITE,
        fontFamily: 'Times-New-Roman',
        fontSize: 12,
    },
    messageLikedOrReportedPopupContainer: {
        width: 241,
        height: 145,
        backgroundColor: WHITE,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: BLUE,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 200,
    },
    closeMessageLikedOrReportedPopup: {
        marginLeft: "auto",
        marginRight: "auto",
        backgroundColor: BLUE,
        borderRadius: 10,
        width: 120,
        height: 40,
        marginTop: 15,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexDirection: "row",
        paddingLeft: 10,
        paddingRight: 15,
        zIndex: 9999,
        elevation: 9999,
    },
    doubleCheckNotification: {
        width: 248,
        height: 151,
        backgroundColor: BLUE,
        borderRadius: 8,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 200,
        padding: 10
    },
    doubleCheckMessageButtons: {
        backgroundColor: WHITE,
        borderRadius: 10,
        width: 56,
        height: 38,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },

    firstTimeLoginGuidingTextBox: {
        width: 183,
        height: 111,
        backgroundColor: WHITE,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: BLUE,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 200,
        padding: 10,
    },
    firstTimeLoginGuidingTextBoxButtonText: {
        fontFamily: "Times-New-Roman",
        fontSize: 16,
        color: BLUE,
    },
    firstTimeLoginGuidingTextBoxButton: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 2,
        marginTop: 2,
    },
    firstTimeLoginGuidingTextBoxContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
});