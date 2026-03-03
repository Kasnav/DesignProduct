import { StyleSheet, View, TextInput, TouchableOpacity, Text, Image } from "react-native";
import { useState } from "react";

import { useRouter } from "expo-router";

const BLUE = '#0000B3';
const NAVYBLUE = '#000080';
const WHITE = '#FFFFFF';
const GRAY = '#B5B5B5';
export default function Index() {
    const [response, setResponse] = useState('');
    const router = useRouter();

    const handleSubmit = async () => {
        try {
            if (response.trim() === '') {
                alert('Please provide an answer before proceeding.');
                return;
            }
            await fetch('http://localhost:3000/api/user/questionTwo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ response }),
            });
            router.push("/home?firstLogin=true");
        }
        catch (err) {
            console.error('Error submitting response:', err);
        }
    }

    return (
        <View style={{height: "100%", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 30, backgroundColor: BLUE}}>
            <Text style={styles.mainText}>
                What events have/do cause(d) these issues?
            </Text>
            <TextInput style={styles.Input}
                multiline
                placeholder="Answer"
                placeholderTextColor={GRAY}
                onChangeText={(text) => setResponse(text)}
                value={response} />
            <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
                <Image source={require('../assets/icons/blue-arrow-right-circle.png')} style={styles.icon} />
                <Text style={styles.submitButtonText}>Next</Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    mainText: {
        color: WHITE,
        fontFamily: "Garamond",
        fontSize: 22,
        fontWeight: "bold",
        width: "60%",
        textAlign: "center"
    },
    Input: {
        width: 314,
        height: 515,
        borderRadius: 8,
        backgroundColor: NAVYBLUE,
        color: WHITE,
        fontFamily: 'Times-New-Roman',
        fontSize: 18,
        padding: 10,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: WHITE,
        borderRadius: 10,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: "center",
        height: 47,
        width: 156,
    },
    submitButtonText: {
        fontFamily: 'Times-New-Roman',
        fontSize: 18,
        color: BLUE,
        marginLeft: "auto",
        marginRight: "auto"
    },
    icon: {
        width: 29,
        height: 29,
        resizeMode: 'contain',
        position: "absolute",
        left: 12
    }
});