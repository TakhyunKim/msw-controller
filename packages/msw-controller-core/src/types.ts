import type {
  HttpResponseResolver,
  RequestHandlerOptions,
  PathParams,
  DefaultBodyType,
  Path,
  RequestHandler as OriginalHttpHandler,
} from "msw";

export type SuccessStatus = 200 | 201 | 202 | 204 | 301 | 302 | 304;
export type ErrorStatus = 400 | 401 | 403 | 404 | 500 | 502 | 503;

export interface UserPresetSuccessStatus<T> {
  status: SuccessStatus;
  label: string;
  response: T;
}
export interface UserPresetErrorStatus {
  status: ErrorStatus;
  label: string;
  response: unknown;
}
/**
 * MSW GUI에서 API 응답 프리셋을 정의할 때 사용하는 타입입니다.
 *
 * @param T - 성공 응답의 데이터 타입
 *
 * @description
 * 사용자가 입력해야 하는 필드:
 * - `status`: HTTP 상태 코드 (성공: 200, 201, 202, 204, 301, 302, 304 | 에러: 400, 401, 403, 404, 500, 502, 503)
 * - `label`: 프리셋을 구분하기 위한 이름 (예: "성공 케이스", "인증 실패")
 * - `response`: 실제 반환될 응답 데이터 (성공 시 T 타입, 에러 시 unknown)
 *
 * @example
 * ```typescript
 * // 성공 케이스 프리셋
 * const successPreset: UserPreset<{ id: number; name: string }> = {
 *   status: 200,
 *   label: "사용자 정보 조회 성공",
 *   response: { id: 1, name: "김개발" }
 * };
 *
 * // 에러 케이스 프리셋
 * const errorPreset: UserPreset = {
 *   status: 404,
 *   label: "사용자 없음",
 *   response: { message: "User not found" }
 * };
 *
 * // 프리셋 사용 예시
 * http.get('/api/users/:id').presets([
 *   successPreset,
 *   errorPreset
 * ]);
 * ```
 */
export type UserPreset<T = unknown> =
  | UserPresetSuccessStatus<T>
  | UserPresetErrorStatus;

export interface PresetSuccessStatus<T> extends UserPresetSuccessStatus<T> {
  key: string;
}
export interface PresetErrorStatus extends UserPresetErrorStatus {
  key: string;
}
export type Preset<T> = PresetSuccessStatus<T> | PresetErrorStatus;

export type HTTPRequestHandler = <
  Params extends PathParams<keyof Params> = PathParams,
  RequestBodyType extends DefaultBodyType = DefaultBodyType,
  ResponseBodyType extends DefaultBodyType = undefined,
  RequestPath extends Path = Path
>(
  path: RequestPath,
  resolver: HttpResponseResolver<Params, RequestBodyType, ResponseBodyType>,
  options?: RequestHandlerOptions
) => OriginalHttpHandler & {
  presets: (presets?: UserPreset<ResponseBodyType>[]) => OriginalHttpHandler;
};
