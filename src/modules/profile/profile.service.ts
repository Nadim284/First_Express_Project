import { pool } from "../../db/index.js"
import type { IProfile } from "./profile.interfeace.js";


const createProfileIntoDB = async (payload : IProfile) => {


    // console.log(payload);

    const {user_id, bio, address, phone, gender} = payload;

    // First check if the user exists

    const user = await pool.query(`SELECT * FROM users WHERE id = $1 `, [user_id]);
    console.log(user);
    
    if(user.rows.length === 0){
        throw new Error("User not found");
    }


    const result = await pool.query(`INSERT INTO profiles (user_id, bio, address, phone, gender) VALUES ($1, $2, $3, $4, $5) RETURNING * `, [user_id, bio, address, phone, gender])
    
    return result;

}

const getAllProfilesFromDB = async() => {
    const result = await pool.query(`
    SELECT 
        profiles.*,
        users.name,
        users.email
    FROM profiles
    JOIN users 
    ON profiles.user_id = users.id
`);
    return result.rows;
}

export const profileService = {
    createProfileIntoDB,
    getAllProfilesFromDB
}