import Greetings from "./components/Greetings";
import Counter from "./components/Counter";
import Users from "./components/Users";
import LoginForm from "./components/LoginForm";

const App = () => {
    return (
      <div>
          <h1>My App</h1>
          <Greetings />

          <hr />

          <Counter />

          <hr />

          <Users />

          <hr />

          <LoginForm />
      </div>
    )
}

export default App
