import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  nome: { type: String, required: true},
  email: { type: String, required: true, unique: true},
  senhaHash: { type: String, required: true},
  idade: { type: Number, required: true},
  role: { type: String, enum: ['user', 'admin'], default: 'user', required: true},
}, { timestamps:(true)} )


const User = mongoose.model('Usuario', UserSchema);

export default User;