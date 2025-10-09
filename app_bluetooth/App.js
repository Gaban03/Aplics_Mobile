import React, {useState, useEffect} from 'react';
import { StyleSheet, Text, View, Button, FlatList, PermissionsAndroid, Platform } from 'react-native';
import { BleManager } from 'react-native-ble-plx';

const manager = new BleManager();

export default function BleScannerComponent() {
  
  // Armazenar os dispositivos bluetooth que conseguir identificar
  const [devices, setDevices] = useState([]);

  // Monitora o status do rádio do Bluetooth (ligado/desligado)
  const [radioPowerOn, setRadioPowerOn] = useState(false);

  useEffect(() => {
   const subscription = manager.onStateChange((state) => {
      if (state === 'PoweredOn') {
        setRadioPowerOn(true);
        subscription.remove();
      }
    }, true);

    return () => {
      subscription.remove();
      manager.destroy(); // Limpa os recursos do BleManager ao desmontar o componente
    }

  }, []);

  const requestBluetoothPermission = async () =>{
    if(Platform.OS === 'android') {
      // Para android < 12, a permissão de localização é suficiente
      const apiLevel = parseInt(Platform.Version.toString(),10);

      if(apiLevel < 31) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,{
            title: 'Permissão de localização',
            message: 'O app precisa de acesso a sua localização para o bluetooth',
            buttonPositive: 'OK'
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } else {
        const result = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        ]);
        return (
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] === PermissionsAndroid.RESULTS.GRANTED &&
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] === PermissionsAndroid.RESULTS.GRANTED &&
          result[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED 
        );
      }
    }
    return true;
  }

  const scanForDevices = async () => {
    const hasPermission = await requestBluetoothPermission();
    if(!hasPermission){
      alert('Por favor, ligue o Bluetooth para inicial o Scanner');
      return;
    }

    // Limpar a lista de dispositivos já varridos
    setDevices([]);
    manager.startDeviceScan(null,null,(error, device) => {
      if(error){
        console.log('SCAN ERROR: ', error);
        if(error.errorCode == 601){ // 601 é código que indica falta de permissão BLUETOOTH_SCAN
          alert('ERRO DE PERMISSÃO');
          manager.stopDeviceScan();
          return;
        }
      }

      if(device && device.name){
        setDevices(prevDevices => {
          if(!prevDevices.some(d => d.id === device.id)) {
            return [...prevDevices, device];
          }
          return prevDevices;
        });
      }
    });

    setTimeout(() => {
      manager.stopDeviceScan();
    }, 5000); // Para de escanear após 5 segundos
  };
  
  return (
    <View style={styles.container}>
      <Text>Dispositivos Bluetooth Encontrados: </Text>
      <Button title="Iniciar Scanner" onPress={scanForDevices}/>
      <FlatList 
        data={devices}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <Text style={styles.deviceText}>{item.name} -- {item.id}</Text>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20
  },
  deviceText: {
    fontSize: 16,
    padding: 10
  }
});
