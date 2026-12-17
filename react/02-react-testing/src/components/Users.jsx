import {useEffect, useState } from "react";

function Users() {
    const [users, setUsers] = useState([]);

    const fetchUsers = async() => {
        const response = await fetch("/api/users");
        const result = await response.json();

        setUsers(result);
    }

    useEffect(() => {
        fetchUsers();
    },[]);

    return (
        <>
            <div>Users</div>
            <ul>
                {
                    users.map((user) => (
                        <li key={user.id}>
                            {user.name}
                        </li>
                    ))
                }
            </ul>
        </>
        
    )
}

export default Users