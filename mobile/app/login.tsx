import { useState } from "react";
import { Text, View, StyleSheet, Alert, TextInput, TouchableOpacity, Image } from "react-native";
import { useFonts } from 'expo-font';

import { useRouter } from "expo-router";

const BLUE = '#0000B3';
const NAVYBLUE = '#000080';
const WHITE = '#FFFFFF';

export default function Index() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  
  const [fontsLoaded] = useFonts({
    'Garamond-Bold': require('../assets/fonts/Garamond-Bold.ttf'),
    'Times-New-Roman': require('../assets/fonts/times.ttf'),
  });
  
  if (!fontsLoaded) return null; // can show a splash here
  
  const goToSignup = () => {
    router.push("/register")
  };

    const handleSubmit = async () => {
    try {
      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const contentType = res.headers.get('content-type') || '';
      let body: any;
      if (contentType.includes('application/json')) {
        body = await res.json();
      } else {
        body = await res.text();
      }

      if (!res.ok) {
        const message = (body && (body.message || body)) || res.statusText || `Status ${res.status}`;
        throw new Error(message);
      }

      const firstTime = await fetch('http://localhost:3000/api/user/firstTime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const firstTimeBody = await firstTime.json();
      if (firstTimeBody.firstLogin){
        router.push("/questionOne")
      }
      else {
        router.push("/home")
      }
    } catch (err: any) {
      Alert.alert('Login failed', err?.message || 'An error occurred');
    }
  };

  return (
    <View style={styles.screen}>
      <Text style={styles.heading}>
        Log In
      </Text>
      <Text style={styles.subHeading} onPress={goToSignup}>
        Don't have an account?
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
          placeholder="●●●●●●●"
          placeholderTextColor={"#b5b5b5"}
          secureTextEntry={true} // This is the key property
          value={password}
          onChangeText={setPassword}
        />
        <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
          <Image source={require('../assets/icons/person.png')} style={styles.icon} />
          <Text style={styles.submitButtonText}>Let's Go!</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: BLUE,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  heading: {
    color: WHITE, 
    fontSize: 24, 
    fontWeight: 'bold', 
    textAlign: 'center',
    fontFamily: 'Garamond-Bold',
  },
  subHeading: {
    color: WHITE, 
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
    backgroundColor: NAVYBLUE,
    borderRadius: 8,
    color: WHITE,
    fontFamily: 'Times-New-Roman',
    fontSize: 18,
  },
  submitButton: {
    backgroundColor: WHITE,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginTop: 33-16,
    height: 47,
    width: 156,
  },
  submitButtonText: {
    fontFamily: 'Times-New-Roman',
    fontSize: 18,
    color: BLUE,
    marginLeft: 16,
  },
  icon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
    marginLeft: 8,
  }
});
