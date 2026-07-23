import React from 'react';
import { View , Text } from "react-native";
interface Aboutprops{
    name: string
}
export default function About({name}:Aboutprops){
    return <View>
        <Text>{name}</Text>
    </View>

}
