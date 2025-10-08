import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, Button, StyleSheet, TextInput } from 'react-native';
import { getFotos, deleteFoto, updateFoto } from '../services/api';

export default function PhotoListScreen({ navigation, route }) {
  const [fotos, setFotos] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');

  useEffect(() => { fetchFotos(); }, []);
  useEffect(() => { if (route.params?.refresh) fetchFotos(); }, [route.params?.refresh]);

  const fetchFotos = async () => {
    const res = await getFotos();
    setFotos(res.data);
  };

  const removeFoto = async (id) => {
    await deleteFoto(id);
    fetchFotos();
  };

  const startEdit = (foto) => {
    setEditingId(foto.id);
    setTitulo(foto.titulo_foto);
    setDescricao(foto.descricao_foto);
  };

  const saveEdit = async (id) => {
    await updateFoto(id, { titulo_foto: titulo, descricao_foto: descricao, data_foto: new Date().toISOString(), uri: fotos.find(f => f.id === id).uri });
    setEditingId(null);
    setTitulo('');
    setDescricao('');
    fetchFotos();
  };

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Button title="Nova Foto" onPress={() => navigation.navigate('Camera')} />

      {fotos.length === 0 ? (
        <View style={styles.empty}><Text>Nenhuma foto cadastrada.</Text></View>
      ) : (
        <FlatList
          data={fotos}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Image source={{ uri: item.uri }} style={styles.image} />
              {editingId === item.id ? (
                <>
                  <TextInput value={titulo} onChangeText={setTitulo} style={styles.input} placeholder="Título" />
                  <TextInput value={descricao} onChangeText={setDescricao} style={styles.input} placeholder="Descrição" />
                  <Button title="Salvar" onPress={() => saveEdit(item.id)} />
                  <Button title="Cancelar" onPress={() => setEditingId(null)} />
                </>
              ) : (
                <>
                  <Text style={styles.title}>{item.titulo_foto}</Text>
                  <Text>{item.descricao_foto}</Text>
                  <Button title="Editar" onPress={() => startEdit(item)} />
                  <Button title="Deletar" color="red" onPress={() => removeFoto(item.id)} />
                </>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: { marginVertical: 10, padding: 10, borderWidth: 1, borderRadius: 8 },
  image: { width: '100%', height: 200, marginBottom: 10 },
  title: { fontWeight: 'bold', fontSize: 16 },
  input: { borderWidth: 1, width: '100%', padding: 8, marginVertical: 5, borderRadius: 6 }
});
