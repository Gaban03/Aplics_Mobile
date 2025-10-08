import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';
import { updateFoto } from '../services/api';

export default function EditPhotoScreen({ route, navigation }) {
  const { foto } = route.params;
  const [titulo, setTitulo] = useState(foto.titulo_foto);
  const [descricao, setDescricao] = useState(foto.descricao_foto);

  async function saveChanges() {
    await updateFoto(foto.id, { ...foto, titulo_foto: titulo, descricao_foto: descricao });
    navigation.navigate('PhotoList');
  }

  return (
    <View style={styles.container}>
      <TextInput value={titulo} onChangeText={setTitulo} style={styles.input} placeholder="Título" />
      <TextInput value={descricao} onChangeText={setDescricao} style={styles.input} placeholder="Descrição" />
      <Button title="Salvar" onPress={saveChanges} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  input: { borderWidth: 1, width: '80%', marginVertical: 10, padding: 10, borderRadius: 8 }
});
