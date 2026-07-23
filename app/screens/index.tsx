import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image, Text, TouchableOpacity, View } from "react-native";

type Props = {
  navigation: NativeStackNavigationProp<any>;
};
export default function Index({ navigation }: any) {
  return <View >
    <View style={{ alignItems: 'center', marginTop: 10 }}>
      <Image source={require("../assets/images/lune.png")} style={{ width: 440, height: 500 }}></Image>
      <Text style={{ fontWeight: "bold", fontSize: 43, marginVertical: 5 }}> MANZIL ABDALLAH</Text>
    </View>
    <View style={{ alignItems: 'center', marginBottom: 30 }}>
      <Text>Engage with the Quran daily in arabic and french! </Text>
    </View>
    <View style={{ alignItems: "center" }}>

      {/* 🔘 Bouton G */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Home')}
        style={{
          backgroundColor: '#000',
          padding: 10,
          borderRadius: 5,
          width: 200,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: 'white', fontWeight: 'bold' }}>
          Get Starte
        </Text>
      </TouchableOpacity>

    </View>
  </View>;


}