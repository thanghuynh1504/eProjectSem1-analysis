<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\UserTb;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $field = $request->validate([
            'name' => 'required|string|unique:userstb,name|max:80',
            'email' => 'required|email|unique:userstb,email|max:80',
            'password' => 'required|confirmed|max:255',
            'phone' => 'min:8|required|string',
        ]);

        $field['password'] = bcrypt($field['password']);

        $newUser = UserTb::create([
            ...$field,
            'role_id' => 2,
        ]);

        $newUser->load('role');
        $userToken = $newUser->createToken($request->name)->plainTextToken;

        return response()->json([
            'user' => $newUser,
            'name' => [
                'id' => $newUser->id,
                'name' => $newUser->name,
                'email' => $newUser->email,
                'role_id' => $newUser->role_id,
                'phone' => $newUser->phone,
            ],
            'token' => $userToken,
        ], 201);
    }

    public function login(Request $request)
    {
        $userLogin = $request->validate([
            'name' => 'required|max:255',
            'password' => 'required',
        ]);

        $findUser = UserTb::where('name', $userLogin['name'])->first();

        if (!$findUser) {
            return response()->json([
                'user_err' => 'Fail to find User',
            ], 404);
        }

        if (!Hash::check($userLogin['password'], $findUser->password)) {
            return response()->json([
                'password_err' => 'Wrong Password',
            ], 401);
        }

        $findUser->load('role');
        $makeToken = $findUser->createToken($findUser->name)->plainTextToken;

        return response()->json([
            'user' => $findUser,
            'name' => [
                'id' => $findUser->id,
                'name' => $findUser->name,
                'email' => $findUser->email,
                'role_id' => $findUser->role_id,
                'phone' => $findUser->phone,
            ],
            'token' => $makeToken,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->tokens()->delete();

        return response()->json([
            'success' => true,
        ]);
    }
}