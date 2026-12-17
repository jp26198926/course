import {useState} from 'react'

const LoginForm = (props) => {
    const [email, setEmail] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        props.onLogin(email);
    }
    return (
        <div>
            <form onSubmit={handleSubmit}>
                <label htmlFor="email">Email</label>
                <input id="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button>Log In</button>
            </form>
        </div>
    )
    }

export default LoginForm
