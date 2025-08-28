import { useEffect, useState } from "react";
import { View, Button, StyleSheet, ScrollView, Image } from "react-native";
import api from "./src/services/api.js"


export default function App(){
  const [cats, setCats] = useState([]);

  useEffect(()=>{
    buscar()
  }, [])
  
  async function buscar() {
    try {
      const result = await api.get('https://api.thecatapi.com/v1/images/search?limit=2')
      console.log("Resposta da API: ", result.data);
      setCats(result.data);
    } catch (error) {
      console.log(error);     
    }
  }

  const _render=()=>{
    const vet=[];
    cats.map((item, index)=>{
      vet.push(
        <View style={styles.card} key={index}>
          <Image 
            source={{uri:item.url}}
            width={400}
            height={400}
          />
        </View>
      )
    })
    return vet
  }

  return (
    <View style={styles.container}>
    <Button 
      title="Clique aqui!"
      onPress={() => buscar()}
    />
      <ScrollView>
        {_render()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  card:{
    marginTop: 50,
    width: '100%',

  }
});