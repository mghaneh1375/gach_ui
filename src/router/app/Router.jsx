import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AppStructue from '../../screens/AppStructure.jsx';
import Login from '../../screens/general/login/Login.jsx';
import Profile from '../../screens/general/profile/Profile.jsx';
const Stack = createNativeStackNavigator();
export default function Router() {
  const HomeComp = props => <AppStructue com={Login} />;
  const LoginComp = props => <AppStructue com={Login} />;
  const ProfileComp = props => <AppStructue com={Profile} />;
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}>
        <Stack.Screen name="Home" component={HomeComp} />
        <Stack.Screen name="Login" component={LoginComp} />
        <Stack.Screen name="Profile" component={ProfileComp} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
