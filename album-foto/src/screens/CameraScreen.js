import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Button, TouchableOpacity, Image, TextInput } from 'react-native';
import { CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from 'expo-file-system/legacy';
import { addFoto } from '../services/api';

export default function CameraScreen({ navigation }) {
  const [facing, setFacing] = useState('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const cameraRef = useRef(null);

  useEffect(() => { requestPermission(); }, []);

  if (!permission) return <View />;
  if (!permission.granted) return (
    <View style={styles.container}>
      <Text>Permissão necessária para câmera</Text>
      <Button title='Conceder Permissão' onPress={requestPermission} />
    </View>
  );

  function toggleCameraFacing() {
    setFacing(current => (current === "back" ? "front" : "back"));
  }

  async function takePicture() {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setCapturedPhoto(photo);
    }
  }

  async function savePhoto() {
    if (!capturedPhoto) return;

    const fileName = `${FileSystem.documentDirectory}${Date.now()}.jpg`;
    await FileSystem.copyAsync({ from: capturedPhoto.uri, to: fileName });

    const newPhoto = {
      titulo_foto: titulo || 'Sem título',
      descricao_foto: descricao || '',
      data_foto: new Date().toISOString(),
      uri: fileName
    };

    await addFoto(newPhoto);

    setCapturedPhoto(null);
    setTitulo('');
    setDescricao('');

    navigation.navigate('PhotoList', { refresh: true });
  }

  if (capturedPhoto) {
    return (
      <View style={styles.container}>
        <Image source={{ uri : capturedPhoto.uri }} style={styles.preview} />
        <TextInput placeholder="Título" value={titulo} onChangeText={setTitulo} style={styles.input} />
        <TextInput placeholder="Descrição" value={descricao} onChangeText={setDescricao} style={styles.input} />
        <Button title="Salvar Foto" onPress={savePhoto} />
        <Button title='Tirar outra foto' onPress={() => setCapturedPhoto(null)} />
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef} />
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.button} onPress={toggleCameraFacing}>
          <Text style={styles.text}>Virar Camera</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={takePicture}>
          <Text style={styles.text}>Tirar Foto</Text>
        </TouchableOpacity>
      </View>
    </View >
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  camera: { flex: 1, width: "100%" },
  overlay: { position: 'absolute', bottom: 20, width: '100%', flexDirection: 'row', justifyContent: 'center' },
  button: { paddingVertical: 12, paddingHorizontal: 20, backgroundColor: "rgba(0,0,0,0.5)", borderRadius: 8, marginHorizontal: 10 },
  text: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  preview: { flex: 1, width: "100%", height: "100%" },
  input: { borderWidth: 1, width: '80%', padding: 10, marginVertical: 10, borderRadius: 8, backgroundColor: '#fff' },
});
