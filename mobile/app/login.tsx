import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { useSession } from "../src/session";

export default function Login() {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  return (
    <View style={styles.screen}>
      <Text style={styles.mark}>MC</Text>
      <Text style={styles.title}>Mind Capital</Text>
      <Text style={styles.quiet}>Think deeper. Lead better. See differently.</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <TextInput autoCapitalize="none" keyboardType="email-address" placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput secureTextEntry placeholder="Password" value={password} onChangeText={setPassword} style={styles.input} />
      <Pressable style={styles.button} onPress={() => void signIn(email, password).then(() => router.replace("/")).catch((reason: Error) => setError(reason.message))}>
        <Text style={styles.buttonText}>Enter</Text>
      </Pressable>
      <Link href="/register" style={styles.link}>Request membership</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f3eee6", justifyContent: "center", padding: 28 },
  mark: { fontFamily: "CormorantGaramond_500Medium", fontSize: 22, color: "#6e2433" },
  title: { fontFamily: "CormorantGaramond_500Medium", fontSize: 42, color: "#2a2420", marginTop: 8 },
  quiet: { color: "#7a6e64", marginBottom: 22 },
  input: { borderBottomWidth: 1, borderBottomColor: "rgba(42,36,32,0.2)", paddingVertical: 12, marginBottom: 8, fontFamily: "Inter_400Regular" },
  button: { marginTop: 18 },
  buttonText: { color: "#6e2433", borderBottomWidth: 1, borderBottomColor: "#b8956c", alignSelf: "flex-start", fontFamily: "Inter_500Medium" },
  link: { marginTop: 18, color: "#6e2433" },
  error: { color: "#6e2433", marginBottom: 8 },
});
