import axios from 'axios';
import Cookies from 'js-cookie';
import { axiosInstance } from '../api/axiosInstance';
import { AuthAPIs } from './apis';

export class AuthServices {
  // flexpay-identity /api/v1/ewa-hr/auth/login chỉ nhận { username, password };
  // gửi thêm field (callbackUrl, recaptchaToken...) sẽ bị BE trả VALIDATION_ERROR 3001.
  static async login(filter: any) {
    const { username, password } = filter ?? {};
    return axiosInstance.post(`${AuthAPIs.LOGIN_ACCESS_TOKEN}`, {
      username,
      password,
    });
  }

  static async verifyLoginOtp(filter: any) {
    return axiosInstance.post(`${AuthAPIs.LOGIN_VERIFY_OTP}`, filter);
  }

  static logout() {
    return axiosInstance.post(`${AuthAPIs.LOGOUT_ACCESS_TOKEN}`, {
      refreshToken: Cookies.get('REFRESH_TOKEN'),
    });
  }

  static resetPassword(userName: any) {
    return axiosInstance.post(`${AuthAPIs.RESET_PASSWORD}/${userName}`);
  }

  static verifyResetPasswordToken(data: any) {
    const { reset_token } = data;
    return axiosInstance.get(`${AuthAPIs.VERIFY_RESET_TOKEN}/${reset_token}`);
  }

  static changeResetPassword(data: any) {
    const { userId } = data;
    const url = AuthAPIs.RESET_CHANGE_PASSWORD.replace(':userId', userId);
    return axiosInstance.put(`${url}`, data).then((x: any) => {
      const res = x?.data?.data;
      if (res == 'SUCCESS') {
        return true;
      }
      return false;
    });
  }
  // Bước 1 của luồng chốt đối soát: BE kiểm tra quyền hr_admin + mật khẩu rồi GỬI OTP SMS,
  // trả { requireOtp, phoneHint } và KHÔNG kèm token.
  static async loginReciliation(filter: any) {
    return axiosInstance.post(`${AuthAPIs.LOGIN_RECILIATION}`, filter);
  }

  // Bước 2: đổi OTP lấy token cho phiên chốt đối soát.
  static async verifyReciliationLoginOtp(filter: any) {
    return axiosInstance.post(
      `${AuthAPIs.LOGIN_RECILIATION_VERIFY_OTP}`,
      filter
    );
  }
}
