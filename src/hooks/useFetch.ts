import { useState, useEffect, useCallback } from "react";

export function useFetch<T = unknown>(url: string, options: RequestInit) {
	const [data, setData] = useState<T | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [isError, setIsError] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [reloadIndex, setReloadIndex] = useState(0);

	const refetch = useCallback(() => {
		setReloadIndex((prev) => prev + 1);
	}, []);

	useEffect(() => {
		if (!url) return;

		const controller = new AbortController();
		const signal = controller.signal;

		const fetchData = async () => {
			setIsLoading(true);
			setIsError(false);
			setError(null);

			try {
				const result = await fetch(url, { ...options, signal });

				if (!result.ok) {
					throw new Error(`HTTP error! status: ${result.status}`);
				}

				const json = await result.json();
				setData(json);
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError")
					return;
				setIsError(true);
				setError((error as Error).message);
			} finally {
				setIsLoading(false);
			}
		};

		fetchData();

		return () => controller.abort();
	}, [url, reloadIndex]);

	return {
		data,
		isLoading,
		isError,
		error,
		refetch,
	};
}

import axios from "axios";
import type { AxiosRequestConfig, AxiosError, CancelTokenSource } from "axios";

export function useFetchWithAxios<T = unknown>(
	url: string,
	options?: AxiosRequestConfig
) {
	const [data, setData] = useState<T | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [isError, setIsError] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [reloadIndex, setReloadIndex] = useState(0);

	const refetch = useCallback(() => {
		setReloadIndex((prev) => prev + 1);
	}, []);

	useEffect(() => {
		if (!url) return;

		const controller = new AbortController();
		const signal = controller.signal;

		const fetchData = async () => {
			setIsLoading(true);
			setIsError(false);
			setError(null);

			try {
				const response = await axios({
					url,
					signal,
					...options,
				});

				setData(response.data);
			} catch (err) {
				const error = err as AxiosError;

				if (axios.isCancel(error) || error.code === "ERR_CANCELED") return;

				setIsError(true);

				setError(error.message || "Unknown error");
			} finally {
				setIsLoading(false);
			}
		};

		fetchData();

		return () => {
			controller.abort();
		};
	}, [url, reloadIndex]);

	return { data, isLoading, isError, error, refetch };
}
