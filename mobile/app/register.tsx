import { useState, useEffect, useRef } from "react";
import { Text, View, StyleSheet, Alert, TextInput, TouchableOpacity, Image, Animated, Easing } from "react-native";
import { useFonts } from 'expo-font';

import { useRouter, useLocalSearchParams } from "expo-router";

const BLUE = '#0000B3';
const NAVYBLUE = '#000080';
const WHITE = '#FFFFFF';

export default function Index() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [realName, setRealName] = useState('');
  const [email, setEmail] = useState('');
  const { verified } = useLocalSearchParams<{ verified?: string; }>();
  const [notifVisible, setNotifVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(100)).current; // start off-screen (100px below)

  useEffect(() => {
    let hideTimeout: any = null;
    if (verified === "true") {
      setNotifVisible(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        hideTimeout = setTimeout(() => {
          Animated.timing(slideAnim, {
            toValue: 100,
            duration: 300,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }).start(() => {
            setNotifVisible(false);
            router.replace("/login");
          });
        }, 1500);
      });
    } else if (verified === "false") {
      Alert.alert("Please verify your email after signing up.", "A verification link will be sent to your email address.");
    }

    return () => {
      if (hideTimeout) clearTimeout(hideTimeout);
      // stop any running animation
      if (slideAnim && typeof slideAnim.stopAnimation === 'function') slideAnim.stopAnimation();
    };
  }, [verified]);

  const [fontsLoaded] = useFonts({
    'Garamond-Bold': require('../assets/fonts/Garamond-Bold.ttf'),
    'Times-New-Roman': require('../assets/fonts/times.ttf'),
  });

  if (!fontsLoaded) return null; // can show a splash here

  const goToLogin = () => {
    router.push("/login")
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email, realName }),
      });

      const contentType = res.headers.get('content-type') || '';
      let body: any;
      let errMessage = ""
      if (contentType.includes('application/json')) {
        body = await res.json();
        console.log(body)
        if (body.errors && body.errors.length > 0) {
          for (let i = 0; i < body.errors.length; i++) {
            errMessage += body.errors[i].msg + (body.errors.length != 1 && body.errors[i] != body.errors.length? ", " : "");
          } 
        }
        else if (body.message){
          errMessage = body.message
        }
      }
      if (!res.ok) {
        Alert.alert('Sign up failed', errMessage || 'An error occurred');
        throw new Error(`${errMessage}`);
      }
      Alert.alert("Verification Mail Sent", "A mail with a verification link has been sent to your entered email address.")

    } catch (err: any) {
    }
  };

  return (
    <View style={styles.screen}>
      {notifVisible && (
        <Animated.View
          style={[
            styles.notification,
            { transform: [{ translateY: slideAnim }] }
          ]}
        >
          <Image source={require("../assets/icons/mail.png")} style={styles.mailIcon} />
          <Text style={styles.notificationText}>Email Verified! Redirecting.</Text>
        </Animated.View>
      )}
      <Text style={styles.heading}>
        Sign Up
      </Text>
      <Text style={styles.subHeading} onPress={goToLogin}>
        Already have an account?
      </Text>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Username"
          placeholderTextColor={"#b5b5b5"}
          value={username}
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Email ID"
          placeholderTextColor={"#b5b5b5"}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="●●●●●●●"
          placeholderTextColor={"#b5b5b5"}
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword}
        />
        <TextInput
          style={styles.input}
          placeholder="Real Name"
          placeholderTextColor={"#b5b5b5"}
          value={realName}
          onChangeText={setRealName}
        />
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Image source={require('../assets/icons/personWhite.png')} style={styles.icon} />
          <Text style={styles.submitButtonText}>Let's Go!</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  notification:{
    width: 344,
    height: 58,
    position: 'absolute',
    bottom: 0,
    borderRadius: 8,
    backgroundColor: NAVYBLUE,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: WHITE,
    fontFamily: 'Times-New-Roman',
    fontSize: 18,
    marginLeft: 30,
  },
  mailIcon: {
    marginLeft: -28,
  },
  heading: {
    color: BLUE,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    fontFamily: 'Garamond-Bold',
  },
  subHeading: {
    color: BLUE,
    fontSize: 20,
    textAlign: 'center',
    marginTop: 4,
    fontFamily: 'Times-New-Roman',
    textDecorationLine: 'underline',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 34,
  },
  input: {
    height: 54,
    width: 314,
    padding: 10,
    backgroundColor: BLUE,
    borderRadius: 8,
    color: WHITE,
    fontFamily: 'Times-New-Roman',
    fontSize: 18,
  },
  submitButton: {
    backgroundColor: NAVYBLUE,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 33 - 16,
    height: 47,
    width: 156,
  },
  submitButtonText: {
    fontFamily: 'Times-New-Roman',
    fontSize: 18,
    color: WHITE,
    marginLeft: 16,
  },
  icon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
    marginLeft: 8,
    color: WHITE,
  }
});
